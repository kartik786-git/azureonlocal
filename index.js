// npm install @azure/storage-blob
import { BlobServiceClient } from "@azure/storage-blob";

const conn =
  "DefaultEndpointsProtocol=http;" +
  "AccountName=devstoreaccount1;" +
  "AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;" +
  "BlobEndpoint=http://localhost:4577/devstoreaccount1;";

const client = BlobServiceClient.fromConnectionString(conn);
const container = client.getContainerClient("my-container");
await container.createIfNotExists();

const blob = container.getBlockBlobClient("hellonpm test.txt");
await blob.upload("Hello from floci-az!", 20);

console.log("Final list of blobs:");
for await (const b of container.listBlobsFlat()) {
  console.log(`  - ${b.name}`);
}
