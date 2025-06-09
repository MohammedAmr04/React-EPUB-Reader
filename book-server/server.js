const express = require("express");
const axios = require("axios");
const fs = require("fs").promises;
const path = require("path");
const app = express();
const port = 3000;

// Create downloads directory if it doesn't exist
const downloadsDir = path.join(__dirname, "downloads");
(async () => {
  try {
    await fs.mkdir(downloadsDir, { recursive: true });
  } catch (error) {
    console.error("Error creating downloads directory:", error.message);
  }
})();

// Endpoint to download book by ID and return file path
app.get("/book/:id", async (req, res) => {
  const bookId = req.params.id;
  const bookUrl = `https://www.gutenberg.org/ebooks/${bookId}.epub3.images`;
  const filePath = path.join(downloadsDir, `book_${bookId}.epub`);

  try {
    // Check if file already exists
    try {
      await fs.access(filePath);
      return res.json({ path: filePath, message: "Book already downloaded" });
    } catch {
      // File doesn't exist, proceed to download
    }

    // Fetch the EPUB file
    const response = await axios.get(bookUrl, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
    });

    // Save the file to the downloads directory
    await fs.writeFile(filePath, Buffer.from(response.data));

    // Send the file path in the response
    res.json({ path: filePath, message: "Book downloaded successfully" });
  } catch (error) {
    console.error("Error downloading book:", {
      message: error.message,
      status: error.response ? error.response.status : "No response",
      url: bookUrl,
    });
    res.status(500).json({
      error: "Failed to download book.",
      details: error.response
        ? `Status: ${error.response.status}, URL: ${bookUrl}`
        : error.message,
    });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
