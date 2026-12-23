import { app } from './app';
import { resolveRuntimeConfig } from './runtime-config';

const { port } = resolveRuntimeConfig(process.env);
app.listen(port, () => process.stdout.write(`LES CADAS API listening on ${port}\n`));
