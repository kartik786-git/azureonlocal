import express from "express";
import multer from "multer";
import { BlobServiceClient } from "@azure/storage-blob";

const conn =
  "DefaultEndpointsProtocol=http;" +
  "AccountName=devstoreaccount1;" +
  "AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;" +
  "BlobEndpoint=http://localhost:4577/devstoreaccount1;";

const client = BlobServiceClient.fromConnectionString(conn);
const container = client.getContainerClient("my-container");
await container.createIfNotExists();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(express.static("public"));

app.get("/api/blobs", async (req, res) => {
  const blobs = [];
  for await (const b of container.listBlobsFlat()) {
    blobs.push({
      name: b.name,
      url: `/blobs/${encodeURIComponent(b.name)}`,
      contentType: b.properties.contentType,
      size: b.properties.contentLength,
    });
  }
  res.json(blobs);
});

app.get("/blobs/:name", async (req, res) => {
  try {
    const blob = container.getBlockBlobClient(req.params.name);
    const response = await blob.download();
    res.setHeader("Content-Type", response.contentType || "application/octet-stream");
    response.readableStreamBody.pipe(res);
  } catch {
    res.status(404).send("Blob not found");
  }
});

app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    const blob = container.getBlockBlobClient(req.file.originalname);
    await blob.upload(req.file.buffer, req.file.size, {
      blobHTTPHeaders: { blobContentType: req.file.mimetype },
    });
    res.json({ success: true, name: req.file.originalname });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(3000, () => console.log("Server at http://localhost:3000"));
