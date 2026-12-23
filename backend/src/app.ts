import express from 'express';
export const app = express();
app.disable('x-powered-by');
app.use(express.json({limit:'1mb'}));
app.get('/api/health',(_req,res)=>res.status(200).json({status:'ok',service:'les-cadas-api'}));
