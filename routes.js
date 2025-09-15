import { Router } from "express";
import ytdl from "ytdl-core";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";

const router = Router();

router.get("/download", async (req, res) => {
  const url = req.query.url;

  if (!url || !ytdl.validateURL(url)) {
    return res.status(400).send("Link inválido ou não enviado");
  }

  try {
    const info = await ytdl.getInfo(url);
    const title = info.videoDetails.title.replace(/[^\w\s]/gi, "_");

    res.setHeader("Content-Disposition", `attachment; filename="${title}.mp3"`);
    res.setHeader("Content-Type", "audio/mpeg");

    const stream = ytdl(url, { quality: "highestaudio" });

    ffmpeg(stream)
      .setFfmpegPath(ffmpegPath)
      .audioBitrate(128)
      .toFormat("mp3")
      .pipe(res, { end: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao processar o vídeo");
  }
});

router.get("/", (req, res) => {
  res.send("Servidor rodando");
});

export default router;
