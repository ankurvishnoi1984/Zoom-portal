const bcrypt = require('bcryptjs');
const sql = require('mssql');
const logger = require('./logger');

const BCRYPT_PATTERN = /^\$2[aby]\$\d{2}\$/;
const BCRYPT_HASH_LENGTH = 60;
const columnFitsHash = {};

const isHashed = (stored) => BCRYPT_PATTERN.test(stored || '');

const verifyPassword = async (plain, stored) => {
    if (!plain || !stored) return false;
    if (isHashed(stored)) return bcrypt.compare(plain, stored);
    return plain === stored;
};

// table and idColumn are fixed names from our code, never user input.
const passwordColumnFitsHash = async (table) => {
    if (columnFitsHash[table] !== undefined) return columnFitsHash[table];

    const request = new sql.Request();
    request.input('table', sql.VarChar, table);
    const result = await request.query(
        `SELECT COLUMNPROPERTY(OBJECT_ID(@table), 'password', 'CharMaxLength') AS len`
    );
    const len = result.recordset[0]?.len;
    columnFitsHash[table] = len === -1 || len >= BCRYPT_HASH_LENGTH;

    if (!columnFitsHash[table]) {
        logger.warn(`${table}.password holds ${len} characters; it needs ${BCRYPT_HASH_LENGTH} to store hashed passwords. Skipping upgrade.`);
    }
    return columnFitsHash[table];
};

const upgradeToHash = async ({ table, idColumn, id, plain, stored }) => {
    if (isHashed(stored)) return;
    try {
        if (!(await passwordColumnFitsHash(table))) return;

        const hash = await bcrypt.hash(plain, 10);
        const request = new sql.Request();
        request.input('hash', sql.VarChar, hash);
        request.input('id', sql.BigInt, id);
        await request.query(`UPDATE ${table} SET password = @hash WHERE ${idColumn} = @id`);
        logger.info(`Upgraded password to hash for ${table} id ${id}`);
    } catch (error) {
        logger.error(`Could not upgrade password hash for ${table} id ${id}: ${error.message}`);
    }
};

module.exports = { verifyPassword, upgradeToHash };
