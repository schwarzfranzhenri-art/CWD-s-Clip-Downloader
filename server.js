const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.post("/download", (req, res) => {
  const { url, quality } = req.body;

  if (!url) {
    return res.status(400).send("No URL");
  }

  const filename = `clip-${Date.now()}.mp4`;

  const output = path.join(__dirname, filename);

  const command = `yt-dlp -f "best[height<=${quality}]" -o "${output}" "${url}"`;

  exec(command, (error) => {
    if (error) {
      console.log(error);
      return res.status(500).send("Download failed");
    }

    res.download(output, () => {
      setTimeout(() => {
        if (fs.existsSync(output)) {
          fs.unlinkSync(output);
        }
      }, 5000);
    });
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});