import express from "express";
import { createServer as createViteServer } from "vite";
import { YoutubeTranscript } from 'youtube-transcript';
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API to fetch YouTube Transcript
  app.get("/api/youtube-transcript", async (req, res) => {
    const videoUrl = req.query.url as string;
    if (!videoUrl) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      const transcript = await YoutubeTranscript.fetchTranscript(videoUrl);
      const fullText = transcript.map(part => {
        const minutes = Math.floor(part.offset / 60000);
        const seconds = Math.floor((part.offset % 60000) / 1000);
        const timestamp = `[${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}]`;
        return `${timestamp} ${part.text}`;
      }).join('\n\n');
      
      res.json({ text: fullText });
    } catch (error: any) {
      console.error("YouTube Transcript Error:", error);
      if (error.message?.includes('Transcript is disabled')) {
        res.status(404).json({ 
          error: "Captions are disabled for this video.",
          code: "TRANSCRIPT_DISABLED",
          suggestion: "Please download the video and upload the file directly to Scriptify for AI transcription."
        });
      } else {
        res.status(500).json({ 
          error: "Could not fetch transcript for this video.",
          suggestion: "The video might be private, age-restricted, or have no captions available."
        });
      }
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
