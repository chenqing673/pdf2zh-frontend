const express = require('express');
const multer = require('multer');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const PORT = 3000;

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

app.use(express.static('public'));
app.use(express.json());

app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.json({ success: false, message: 'No file uploaded' });
  }
  
  const filePath = path.resolve(req.file.path);
  
  res.json({ 
    success: true, 
    message: 'File uploaded successfully',
    filePath: filePath 
  });
});

app.get('/execute', (req, res) => {
  const filePath = req.query.path;
  
  if (!filePath) {
    return res.json({ success: false, message: 'No file path provided' });
  }
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
  
  const { spawn } = require('child_process');
  const child = spawn('pdf2zh', ['--ocr-workaround', filePath]);
  
  let stdout = '';
  let stderr = '';
  
  child.stdout.on('data', (data) => {
    const text = data.toString();
    stdout += text;
    res.write(`data: ${JSON.stringify({ type: 'stdout', data: text })}\n\n`);
  });
  
  child.stderr.on('data', (data) => {
    const text = data.toString();
    stderr += text;
    res.write(`data: ${JSON.stringify({ type: 'stderr', data: text })}\n\n`);
  });
  
  child.on('close', (code) => {
    let outputPath = '';
    let monoPdfPath = '';
    let dualPdfPath = '';
    
    if (stdout) {
      const monoIndex = stdout.indexOf('Mono PDF:');
      const dualIndex = stdout.indexOf('Dual PDF:');
      
      if (monoIndex !== -1) {
        let monoStart = monoIndex + 'Mono PDF:'.length;
        let monoEnd = stdout.indexOf('.pdf', monoStart);
        if (monoEnd !== -1) {
          monoEnd += 4;
          monoPdfPath = stdout.substring(monoStart, monoEnd).replace(/[\r\n]/g, '').trim();
        }
      }
      
      if (dualIndex !== -1) {
        let dualStart = dualIndex + 'Dual PDF:'.length;
        let dualEnd = stdout.indexOf('.pdf', dualStart);
        if (dualEnd !== -1) {
          dualEnd += 4;
          dualPdfPath = stdout.substring(dualStart, dualEnd).replace(/[\r\n]/g, '').trim();
        }
      }
      
      outputPath = dualPdfPath || monoPdfPath;
    }
    
    if (!outputPath) {
      const basename = path.basename(filePath, '.pdf');
      outputPath = path.join(__dirname, basename + '_zh.pdf');
    }
    
    const result = {
      type: 'complete',
      success: code === 0,
      code: code,
      stdout: stdout,
      stderr: stderr,
      filePath: filePath,
      outputPath: outputPath,
      monoPdfPath: monoPdfPath,
      dualPdfPath: dualPdfPath
    };
    
    res.write(`data: ${JSON.stringify(result)}\n\n`);
    res.end();
  });
  
  child.on('error', (error) => {
    res.write(`data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`);
    res.end();
  });
  
  req.on('close', () => {
    child.kill();
  });
});

app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Server running on ${url}`);
  
  exec(`start ${url}`);
});