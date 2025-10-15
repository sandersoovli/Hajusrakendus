// server.js
const express = require('express');
const bodyParser = require('body-parser');
const posts = [];
const router = require('./router')(posts);

const app = express();
const PORT = 3015;

app.use(bodyParser.json());

// --- Static client side ---
app.get('/', (req, res) => {
  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <title>Blog</title>
    <style>
      body { font-family: sans-serif; max-width: 800px; margin: auto; padding: 1rem; }
      .post { border: 1px solid #ccc; padding: 1rem; margin-bottom: 1rem; border-radius: 8px; }
      .comment { margin-left: 1rem; font-size: 0.9rem; color: #555; }
    </style>
  </head>
  <body>
    <h1>Blog</h1>
    <form id="postForm">
      <input type="text" id="title" placeholder="Title" required style="width: 100%; padding:0.5rem"><br><br>
      <textarea id="content" placeholder="Content..." required style="width:100%; padding:0.5rem"></textarea><br><br>
      <button type="submit">Add Post</button>
    </form>
    <hr>
    <div id="posts"></div>

    <script>
      const postsDiv = document.getElementById('posts');
      const postForm = document.getElementById('postForm');

      async function loadPosts() {
        const res = await fetch('/api/posts');
        const data = await res.json();
        postsDiv.innerHTML = '';
        data.forEach(post => {
          const postEl = document.createElement('div');
          postEl.className = 'post';
          postEl.innerHTML = \`
            <h2>\${post.title}</h2>
            <p>\${post.content}</p>
            <div id="comments-\${post.id}">
              \${post.comments.map(c => '<div class="comment"><b>'+c.author+':</b> '+c.text+'</div>').join('')}
            </div>
            <form onsubmit="addComment(event, \${post.id})">
              <input type="text" name="author" placeholder="Name" style="width: 20%;">
              <input type="text" name="text" placeholder="Comment" required style="width: 60%;">
              <button type="submit">Add Comment</button>
            </form>
          \`;
          postsDiv.appendChild(postEl);
        });
      }

      async function addComment(e, postId) {
        e.preventDefault();
        const form = e.target;
        const author = form.author.value;
        const text = form.text.value;
        if(!text) return;
        await fetch('/api/posts/'+postId+'/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ author, text })
        });
        form.text.value = '';
        loadPosts();
      }

      postForm.addEventListener('submit', async e => {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const content = document.getElementById('content').value;
        await fetch('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content })
        });
        document.getElementById('title').value = '';
        document.getElementById('content').value = '';
        loadPosts();
      });

      loadPosts();
    </script>
  </body>
  </html>
  `);
});

// Use router
app.use('/', router);

app.listen(PORT, () => console.log(`Server is running: http://localhost:${PORT}`));
