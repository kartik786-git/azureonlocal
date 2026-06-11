# pip install azure-storage-blob
from azure.storage.blob import BlobServiceClient

conn = (
    "DefaultEndpointsProtocol=http;"
    "AccountName=devstoreaccount1;"
    "AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;"
    "BlobEndpoint=http://localhost:4577/devstoreaccount1;"
)

client = BlobServiceClient.from_connection_string(conn)
try:
    container = client.create_container("my-container")
    print("Container 'my-container' created.")
except Exception:
    container = client.get_container_client("my-container")
    print("Container 'my-container' already exists.")

blobs = container.list_blobs()
blob_list = list(blobs)
print("Existing blobs:")
for b in blob_list:
    print(f"  - {b.name}")

blob_name = "hello next next.txt"
blob = client.get_blob_client("my-container", blob_name)

exists = any(b.name == blob_name for b in blob_list)
if exists:
    print(f"Blob '{blob_name}' already exists. Overwriting...")
else:
    print(f"Blob '{blob_name}' does not exist. Creating...")

blob.upload_blob(b"Hello from floci-az!", overwrite=True)
print(f"Blob '{blob_name}' uploaded successfully.")
print("Final list of blobs:")
for b in container.list_blobs():
    print(f"  - {b.name}")