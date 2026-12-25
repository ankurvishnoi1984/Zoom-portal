const nodemailer = require("nodemailer");
const path = require("path");
const logger = require("../utils/logger");
const { cwd } = process;

const transporter = nodemailer.createTransport({  
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    },
    tls:{
        rejectUnauthorized:true
    }
});

const sendAndRespond = (mailOptions, res) => {
    transporter.sendMail(mailOptions, function(error){ 
        if (error){
            logger.error(`Error sending mail: ${error.message}`);
            return res.status(500).json({message:'Error in sending mail',errorCode:'0'})
        } 
        res.status(201).json({message:'email send sucsessfully',errorCode:'1'})
    });
};

exports.SendMail = async (req,res)=>{

    const {email,meetingId,passcode,murl,url,title,eventStartDate,eventEndDate} = req.body;
    const filename = req.file && req.file.filename ? req.file.filename : null;
    try {
        let mailOptions;
        if(filename){
            mailOptions = {
               from: process.env.MAIL_FROM,
               to: email,
               subject:"Meeting Details",
               html: `
                     <p> <strong>This is Meeting Details template by Netcast Service </strong></p>
                     <p><strong>Meeting Title :</strong> ${title},</p>
                     <p><strong>Meeting Start Date :</strong> ${eventStartDate},</p>
                     <p><strong>Meeting End Date :</strong> ${eventEndDate},</p>
                     <p><strong>Zoom Url :</strong> ${url},</p>
                     ${murl && murl !== 'null' ? `<p><strong>Meeting Url :</strong> ${murl},</p>` : ''}
                     <p><strong>Meeting Id :</strong> ${meetingId},</p>
                     <p><strong>Meeting Passcode :</strong> ${passcode},</p>
                     
                     <br>
         
                     <br>
                     <p>Thanks and regards,</p>
                     <p>Netcast Services</p>
                     <p>Mo. 8751256589</p>
                   `,
    
               attachments:[
                   {   // data uri as an attachment
                       path:path.join(cwd(), 'uploads', filename),
                       filename: path.basename(req.file.originalname)
                   }
               ]
           }

        }
        else{
            mailOptions = {
                from: process.env.MAIL_FROM,
                to: email,
                subject:"Meeting Details",
                html: `
                      <p> <strong>This is Meeting Details template by Netcast Service </strong></p>
                      <p><strong>Meeting Title :</strong> ${title},</p>
                      <p><strong>Meeting Start Date :</strong> ${eventStartDate},</p>
                      <p><strong>Meeting End Date :</strong> ${eventEndDate},</p>
                     <p><strong>Zoom Url :</strong> ${url},</p>
                     ${murl && murl !== 'null' ?  `<p><strong>Meeting Url :</strong> ${murl},</p>` : ''}
                      <p><strong>Meeting Id :</strong> ${meetingId},</p>
                      <p><strong>Meeting Passcode :</strong> ${passcode},</p>
                      
                      <br>
          
                      <br>
                      <p>Thanks and regards,</p>
                      <p>Netcast Services</p>
                      <p>Mo. 8751256589</p>
                    `,

            }
        }
         

        sendAndRespond(mailOptions, res);
    } catch (error) {
       logger.error(`Error in /controller/MailerCont: ${error.message}`);
       res.status(500).json({message:'Error in sending mail',errorCode:'0'})
    }
}

// working code
exports.SendMailForPhysical = async (req,res)=>{

    const {email,title,eventStartDate,eventEndDate,eventLocation} = req.body;
    const filename = req.file && req.file.filename ? req.file.filename : null;
    try {
        let mailOptions;
        if(filename){
            mailOptions = {
               from: process.env.MAIL_FROM,
               to: email,
               subject:"Meeting Details",
               html: `
                     <p> <strong>This is Meeting Details template by Netcast Service </strong></p>
                     <p><strong>Meeting Title :</strong> ${title},</p>
                     <p><strong>Meeting Start Date :</strong> ${eventStartDate},</p>
                     <p><strong>Meeting End Date :</strong> ${eventEndDate},</p>
                     <p><strong>Meeting Location :</strong> ${eventLocation},</p>
                     
                     <br>
         
                     <br>
                     <p>Thanks and regards,</p>
                     <p>Netcast Services</p>
                     <p>Mo. 8751256589</p>
                   `,
    
               attachments:[
                   {   // data uri as an attachment
                       path:path.join(cwd(), 'uploads', filename),
                       filename: path.basename(req.file.originalname)
                   }
               ]
              
           }

        }
        else{
            mailOptions = {
                from: process.env.MAIL_FROM,
                to: email,
                subject:"Meeting Details",
                html: `
                      <p> <strong>This is Meeting Details template by Netcast Service </strong></p>
                      <p><strong>Meeting Title :</strong> ${title},</p>
                      <p><strong>Meeting Start Date :</strong> ${eventStartDate},</p>
                      <p><strong>Meeting End Date :</strong> ${eventEndDate},</p>
                      <p><strong>Meeting Location :</strong> ${eventLocation},</p>
                      
                      <br>
          
                      <br>
                      <p>Thanks and regards,</p>
                      <p>Netcast Services</p>
                      <p>Mo. 8751256589</p>
                    `,

            }
        }
         

        sendAndRespond(mailOptions, res);
    } catch (error) {
       logger.error(`Error in /controller/MailerCont: ${error.message}`);
       res.status(500).json({message:'Error in sending mail',errorCode:'0'})
    }
}

