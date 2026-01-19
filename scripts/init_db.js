import { getClient } from '../src/db';
import * as fs from 'fs';
import * as path from 'path';
async function main() {
    console.log('Initializing Database...');
    const client = await getClient();
    try {
        const sqlPath = path.join(__dirname, '../database/migrations/01_init_public_schema.sql');
        const sql = fs.readFileSync(sqlPath, 'utf-8');
        await client.query(sql);
        console.log('Public Schema Initialized.');
    }
    catch (e) {
        console.error('Init failed:', e);
    }
    finally {
        client.release();
        process.exit(0);
    }
}
main();
//# sourceMappingURL=init_db.js.map