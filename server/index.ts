import app from '../api/index';

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`RCS Prime API rodando em http://localhost:${PORT}`);
});
