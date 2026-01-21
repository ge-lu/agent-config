import path from 'path';
import fs from 'fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  // 动态获取基础路径函数
  const getBaseDir = () => {
    try {
      const configPath = path.join(__dirname, 'public/config.js');
      if (fs.existsSync(configPath)) {
        const content = fs.readFileSync(configPath, 'utf-8');
        const match = content.match(/base_URL:\s*['"](.*?)['"]/);
        if (match && match[1]) {
          return match[1];
        }
      }
    } catch (e) {
      console.error('读取 config.js 失败:', e);
    }
    return path.join(__dirname, 'config');
  };

  const CONFIG_BASE_PATH = getBaseDir();

  return {
    server: {
      port: 3010,
      host: '0.0.0.0',
    },
    base: '/',
    plugins: [
      react(),
      {
        name: 'file-api-plugin',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const url = new URL(req.url || '', `http://${req.headers.host}`);

            // --- 读取文件列表接口 ---
            if (url.pathname === '/api/get-files' && req.method === 'GET') {
              try {
                const section = url.searchParams.get('section');
                let subDir = 'nodes';
                let extensions = ['.yaml', '.yml'];

                if (section === 'prompts') {
                  subDir = 'prompts';
                  extensions = ['.st', '.yaml', '.yml'];
                } else if (section === 'workflows') {
                  subDir = 'workflows';
                } else if (section === 'positions') {
                  subDir = 'positions';
                  extensions = ['.json'];
                }

                const fullPath = path.join(CONFIG_BASE_PATH, subDir);
                if (!fs.existsSync(fullPath)) {
                  res.end(JSON.stringify([]));
                  return;
                }

                // 递归读取函数 (用于 prompts)
                const getFilesRecursive = (dir: string, relativeTo: string = '') => {
                  let results: { path: string, content: string }[] = [];
                  const list = fs.readdirSync(dir);

                  list.forEach(file => {
                    const filePath = path.join(dir, file);
                    const relPath = path.join(relativeTo, file);
                    const stat = fs.statSync(filePath);

                    if (stat && stat.isDirectory()) {
                      results = results.concat(getFilesRecursive(filePath, relPath));
                    } else if (extensions.some(ext => file.endsWith(ext))) {
                      const content = fs.readFileSync(filePath, 'utf8');
                      results.push({ path: relPath, content });
                    }
                  });
                  return results;
                };

                const files = getFilesRecursive(fullPath);
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(files));
              } catch (error) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: error.message }));
              }
              return;
            }


            // --- 删除文件接口 ---
            if (req.url === '/api/delete-file' && req.method === 'POST') {
              let body = '';
              req.on('data', chunk => body += chunk);
              req.on('end', () => {
                try {
                  const data = JSON.parse(body);
                  const { section, fileName } = data;

                  let subDir = 'nodes';
                  let extension = '.yaml';

                  if (section === 'prompts') {
                    subDir = 'prompts';
                    extension = '.st';
                  } else if (section === 'workflows') {
                    subDir = 'workflows';
                    extension = '.yaml';
                  } else if (section === 'positions') {
                    subDir = 'positions';
                    extension = '.json';
                  }

                  const filePath = path.join(CONFIG_BASE_PATH, subDir, `${fileName}${extension}`);
                  if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: true }));
                  } else {
                    res.statusCode = 404;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: '文件不存在' }));
                  }
                } catch (error) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: error.message }));
                }
              });
              return;
            }

            // --- 保存文件接口 ---
            if (req.url === '/api/save-file' && req.method === 'POST') {
              let body = '';
              req.on('data', chunk => body += chunk);
              req.on('end', () => {
                try {
                  const data = JSON.parse(body);
                  const { section, fileName, content } = data;

                  let subDir = 'nodes';
                  let extension = '.yaml';

                  if (section === 'prompts') {
                    subDir = 'prompts';
                    extension = '.st';
                  } else if (section === 'workflows') {
                    subDir = 'workflows';
                    extension = '.yaml';
                  } else if (section === 'positions') {
                    subDir = 'positions';
                    extension = '.json';
                  }

                  const filePath = path.join(CONFIG_BASE_PATH, subDir, `${fileName}${extension}`);

                  const dir = path.dirname(filePath);
                  if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir, { recursive: true });
                  }

                  fs.writeFileSync(filePath, content, 'utf8');

                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ success: true }));
                } catch (error) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: error.message }));
                }
              });
            } else {
              next();
            }
          });
        }
      }
    ],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.NODES_URL': JSON.stringify(env.NODES_URL),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
