import express from "express";
import { app } from "./application.js";
import config from "./app/config/index.js";

void express;

const PORT = config.port;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`server is listening on port ${PORT}`);
  });
}

export default app;
