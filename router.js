const express = require('express');

module.exports = (posts) => {
  const router = express.Router();

  // Get all posts
  router.get('/api/posts', (req, res) => res.json(posts));

  // Add new post
  router.post('/api/posts', (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) 
      return res.status(400).json({ error: 'Title and content are required' });

    const newPost = { id: posts.length + 1, title, content, comments: [] };
    posts.push(newPost);
    res.status(201).json(newPost);
  });

  // Add comment to a post
  router.post('/api/posts/:id/comments', (req, res) => {
    const { id } = req.params;
    const { author, text } = req.body;
    const post = posts.find(p => p.id === parseInt(id));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (!text) return res.status(400).json({ error: 'Comment text is required' });

    const newComment = { 
      id: post.comments.length + 1, 
      author: author || 'Anonymous', 
      text, 
      createdAt: new Date().toISOString() 
    };
    post.comments.push(newComment);
    res.status(201).json(newComment);
  });

  // Get comments for a specific post
router.get('/api/posts/:id/comments', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post.comments);
});

  
  // Root route
  router.get('/', (req, res) => res.send('Hello! API is working. Use /api/posts endpoint.'));

  return router;
};
