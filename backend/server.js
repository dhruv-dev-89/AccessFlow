import app from "./src/app.js"
import "./src/jobs/accessExpiry.job.js";
import "./src/jobs/emailOtpCleanup.job.js";

import dotenv from "dotenv"
dotenv.config();

const port = Number(process.env.PORT) || 3000;
app.listen(port, "0.0.0.0",()=>{
    console.log(`Server started on port ${port}`);
})
