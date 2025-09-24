const express = require('express');
const bodyParser = require('body-parser');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// ==============================
// ✅ SQL Server Configuration (Updated)
// ==============================
const config = {
    user: 'sa',
    password: 'Safeerulla@123$', // Updated password
    server: 'LAPTOP-M1KEO4CF\\SQL2022', // Updated server
    database: 'TEST2',
    options: {
        encrypt: false, // Disable encryption for local development
        trustServerCertificate: true, // Trust self-signed certificates
    },
    port: 1433
};

// ==============================
// ✅ Test Route
// ==============================
app.get('/', (req, res) => res.send('Server is running!'));

// ==============================
// ✅ Save / Update Applicant
// ==============================
app.post('/api/save', async (req, res) => {
    try {
        const { appno, appdate, appname, appposition, appdob, appage, appgender,
                appmobile, appemail, appreason, appnoyears, appcurrentemployer, appnp } = req.body;

        if (!appno) return res.status(400).json({ error: "appno is required" });

        await sql.connect(config);
        const request = new sql.Request();
        request
            .input('APP_NO', sql.VarChar(10), appno)
            .input('APP_DATE', sql.Date, appdate)
            .input('APP_NAME', sql.VarChar(250), appname)
            .input('APP_POSITION', sql.VarChar(250), appposition)
            .input('APP_DOB', sql.Date, appdob)
            .input('APP_AGE', sql.Int, appage)
            .input('APP_GENDER', sql.VarChar(15), appgender)
            .input('APP_MOBILE', sql.VarChar(15), appmobile)
            .input('APP_EMAIL', sql.VarChar(50), appemail)
            .input('APP_REASON', sql.VarChar(250), appreason || null)
            .input('APP_NOYEARS', sql.Decimal(5, 2), appnoyears || null)
            .input('APP_CURRENTEMPLOYER', sql.VarChar(250), appcurrentemployer || null)
            .input('APP_NP', sql.Int, appnp || null);

        await request.execute('SP_APPLICANT_SAVE');

        res.status(200).json({ message: 'Applicant saved successfully!' });

    } catch (err) {
        console.error('Save Error:', err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
});

// ==============================
// ✅ Delete Applicant
// ==============================
app.delete('/api/delete/:appid', async (req, res) => {
    try {
        await sql.connect(config);
        const request = new sql.Request();
        request.input('APP_ID', sql.Int, req.params.appid);
        await request.execute('SP_APPLICANT_DELETE');

        res.status(200).json({ message: 'Applicant deleted successfully!' });

    } catch (err) {
        console.error('Delete Error:', err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
});

// ==============================
// ✅ Fetch All Applicants
// ==============================
app.get('/api/fetch', async (req, res) => {
    try {
        await sql.connect(config);
        const request = new sql.Request();
        const result = await request.execute('SP_APPLICANT_FETCH');

        res.status(200).json(result.recordset);

    } catch (err) {
        console.error('Fetch Error:', err);
        res.status(500).json({ error: 'Server error', details: err.message });
    }
});

// ==============================
// ✅ Start Server
// ==============================
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
