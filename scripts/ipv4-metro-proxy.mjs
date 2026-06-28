import net from "node:net";

const listenPort = Number(process.env.LISTEN_PORT ?? 8090);
const targetPort = Number(process.env.TARGET_PORT ?? 8090);

const server = net.createServer((client) => {
  const target = net.connect({ host: "::1", port: targetPort, family: 6 });

  client.pipe(target);
  target.pipe(client);

  const close = () => {
    client.destroy();
    target.destroy();
  };

  client.on("error", close);
  target.on("error", close);
});

server.listen(listenPort, "127.0.0.1", () => {
  console.log(`Proxying 127.0.0.1:${listenPort} to [::1]:${targetPort}`);
});
