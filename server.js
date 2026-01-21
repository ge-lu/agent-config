import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 8088;

app.use(cors());
app.use(express.json());

// 静态文件服务 - 指向打包后的目录
app.use(express.static(path.join(__dirname, 'dist')));

// 动态获取基础路径函数
const getBaseDir = () => {
    try {
        const possiblePaths = [path.join(__dirname, 'config.js')];
        for (const configPath of possiblePaths) {
            if (fs.existsSync(configPath)) {
                const content = fs.readFileSync(configPath, 'utf-8');
                const match = content.match(/base_URL:\s*['"](.*?)['"]/);
                if (match && match[1]) return match[1];
            }
        }
    } catch (e) {
        console.error('读取 config.js 失败:', e);
    }
    return path.join(__dirname, 'config');
};

const CONFIG_BASE_PATH = getBaseDir();

// --- API 接口保持不变 ---
app.get('/api/get-files', (req, res) => {
    try {
        const section = req.query.section;
        let subDir = 'nodes';
        let extensions = ['.yaml', '.yml'];
        if (section === 'prompts') { subDir = 'prompts'; extensions = ['.st', '.yaml', '.yml']; }
        else if (section === 'workflows') subDir = 'workflows';
        else if (section === 'positions') { subDir = 'positions'; extensions = ['.json']; }

        const fullPath = path.join(CONFIG_BASE_PATH, subDir);
        if (!fs.existsSync(fullPath)) return res.json([]);

        const getFilesRecursive = (dir, relativeTo = '') => {
            let results = [];
            const list = fs.readdirSync(dir);
            list.forEach(file => {
                const filePath = path.join(dir, file);
                const relPath = path.join(relativeTo, file);
                const stat = fs.statSync(filePath);
                if (stat && stat.isDirectory()) results = results.concat(getFilesRecursive(filePath, relPath));
                else if (extensions.some(ext => file.endsWith(ext))) {
                    const content = fs.readFileSync(filePath, 'utf8');
                    results.push({ path: relPath, content });
                }
            });
            return results;
        };
        res.json(getFilesRecursive(fullPath));
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/save-file', (req, res) => {
    try {
        const { section, fileName, content } = req.body;
        let subDir = 'nodes', extension = '.yaml';
        if (section === 'prompts') { subDir = 'prompts'; extension = '.st'; }
        else if (section === 'workflows') { subDir = 'workflows'; extension = '.yaml'; }
        else if (section === 'positions') { subDir = 'positions'; extension = '.json'; }

        const filePath = path.join(CONFIG_BASE_PATH, subDir, `${fileName}${extension}`);
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(filePath, content, 'utf8');
        res.json({ success: true });
    } catch (error) {
        console.error('Save file failed:', error);
        // 捕获权限错误
        if (error.code === 'EACCES') {
            return res.status(403).json({
                error: 'Permission denied: Server cannot write to file.',
                detail: 'Please run "./fix-permissions.sh" on the server.'
            });
        }
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/delete-file', (req, res) => {
    try {
        const { section, fileName } = req.body;
        let subDir = 'nodes', extension = '.yaml';
        if (section === 'prompts') { subDir = 'prompts'; extension = '.st'; }
        else if (section === 'workflows') { subDir = 'workflows'; extension = '.yaml'; }
        else if (section === 'positions') { subDir = 'positions'; extension = '.json'; }

        const filePath = path.join(CONFIG_BASE_PATH, subDir, `${fileName}${extension}`);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'File not found' });
        }
    } catch (error) {
        console.error('Delete file failed:', error);
        if (error.code === 'EACCES') {
            return res.status(403).json({
                error: 'Permission denied: Server cannot delete file.',
                detail: 'Please check permissions.'
            });
        }
        res.status(500).json({ error: error.message });
    }
});

// --- 路由处理 ---
// 排除 JS/CSS 等静态资源请求，避免 404 的资源返回 index.html
app.get('*', (req, res) => {
    const ext = path.extname(req.path).toLowerCase();
    const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp', '.json', '.ttf', '.woff', '.woff2'];

    // 如果是静态资源且之前没被 express.static 处理，说明文件不存在，直接 404
    // if (staticExtensions.includes(ext)) {
    //     return res.status(404).send('Resource not found');
    // }

    if (staticExtensions.includes(ext)) {
        res.sendFile(path.join(__dirname, req.path));
        return
    }

    // 否则返回 index.html 支持前端路由
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`Production server running at http://0.0.0.0:${port}`);
});
