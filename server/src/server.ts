import app from "./app";
import config from "./app/config";

const PORT = config.port;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`server is listening on port ${PORT}`);
  });
}

export default app;
