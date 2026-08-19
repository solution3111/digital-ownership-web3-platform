import "dotenv/config";
import express from "express";
import cors from "cors";
import { getPinata } from "./pinata.js";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 3001);

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "digital-ownership-backend"
  });
});

app.post("/api/upload-url", async (req, res) => {
  try {
    const pinata = getPinata();

    const name =
      typeof req.body?.name === "string" && req.body.name.trim()
        ? req.body.name.trim()
        : "digital-asset";

    const url = await pinata.upload.public.createSignedURL({
      expires: 60,
      name
    });

    res.json({
      ok: true,
      url,
      expiresIn: 60
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to create upload URL"
    });
  }
});
app.post("/api/metadata", async (req, res) => {
  try {
    const { name, description, image, attributes } = req.body ?? {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof image !== "string" ||
      !image.trim()
    ) {
      return res.status(400).json({
        ok: false,
        error: "name and image are required"
      });
    }

    const metadata = {
      name: name.trim(),
      description:
        typeof description === "string"
          ? description.trim()
          : "",
      image: image.trim(),
      attributes:
        Array.isArray(attributes)
          ? attributes
          : []
    };

    const pinata = getPinata();

    const upload = await pinata.upload.public
      .json(metadata)
      .name(`${name.trim()}-metadata.json`);

    res.json({
      ok: true,
      cid: upload.cid,
      uri: `ipfs://${upload.cid}`,
      metadata
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to upload metadata"
    });
  }
});
app.listen(PORT, "0.0.0.0", () => {
  console.log("Digital Ownership backend running on port " + PORT);
});
