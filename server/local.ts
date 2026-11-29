import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin, Connect } from "vite";
import { change, initial } from "../shared/model.ts";
export function localAdmin(): Plugin {
  let db: DatabaseSync;
  function database() {
    if (!db) {
      mkdirSync(".turnia", { recursive: true });
      db = new DatabaseSync(resolve(".turnia/agenda.sqlite"));
      db.exec(
        "CREATE TABLE IF NOT EXISTS agenda(id INTEGER PRIMARY KEY, version INTEGER, data TEXT)",
      );
      db.prepare("INSERT OR IGNORE INTO agenda VALUES(1,0,?)").run(
        JSON.stringify(initial()),
      );
    }
    return db;
  }
  const api: Connect.NextHandleFunction = async (req, res, next) => {
    if (req.url?.split("?")[0] !== "/api/admin") return next();
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    const host = (req.headers.host || "").split(":")[0];
    if (
      !["localhost", "127.0.0.1"].includes(host) ||
      !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress || "",
      )
    ) {
      res.statusCode = 403;
      res.end("{}");
      return;
    }
    try {
      const conn = database();
      const read = () =>
        conn.prepare("SELECT version,data FROM agenda WHERE id=1").get() as {
          version: number;
          data: string;
        };
      if (req.method === "GET") {
        const row = read();
        res.end(
          JSON.stringify({ version: row.version, data: JSON.parse(row.data) }),
        );
        return;
      }
      if (
        req.method !== "POST" ||
        req.headers.origin !== "http://" + req.headers.host ||
        req.headers["content-type"] !== "application/json"
      ) {
        res.statusCode = 403;
        res.end("{}");
        return;
      }
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 1800000) throw Error("Imagen demasiado grande");
      }
      const cmd = JSON.parse(body),
        row = read(),
        data = JSON.parse(row.data);
      change(data, cmd.group, cmd.row, cmd.remove);
      const updated = conn
        .prepare(
          "UPDATE agenda SET version=version+1,data=? WHERE id=1 AND version=?",
        )
        .run(JSON.stringify(data), cmd.version);
      if (!updated.changes) {
        res.statusCode = 409;
        throw Error("La agenda cambió. Recarga antes de guardar.");
      }
      res.end(JSON.stringify({ version: row.version + 1, data }));
    } catch (e) {
      if (res.statusCode === 200) res.statusCode = 400;
      res.end(
        JSON.stringify({
          error: e instanceof Error ? e.message : "Error al guardar",
        }),
      );
    }
  };
  return {
    name: "turnia-local",
    configureServer(s) {
      s.middlewares.use(api);
    },
    configurePreviewServer(s) {
      s.middlewares.use(api);
    },
  };
}
