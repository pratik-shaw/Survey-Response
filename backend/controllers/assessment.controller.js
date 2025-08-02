const transporter = require('../config/email.config');

const submitAssessment = async (req, res) => {
  try {
    const { studentData, responses, timestamp, sessionId } = req.body;

    // Validate input
    if (!studentData || !responses || !Array.isArray(responses)) {
      return res.status(400).json({ error: 'Missing required data' });
    }

    // Validate student data
    const { studentName, parentName, schoolName, className } = studentData;
    if (!studentName || !parentName || !schoolName || !className) {
      return res.status(400).json({ error: 'All student information fields are required' });
    }

    // Format responses for email
    let responseText = '';
    responses.forEach((response, index) => {
      responseText += `\nQ${index + 1}: ${response.question}\nAnswer: ${response.selectedOption}\n`;
    });

    // Create email content
    const emailSubject = `Video Learning Assessment - ${studentName}`;
    const emailBody = `
VIDEO LEARNING ASSESSMENT SUBMISSION
=====================================

STUDENT INFORMATION:
-------------------
Student Name: ${studentName}
Parent/Guardian: ${parentName}
School: ${schoolName}
Class: ${className}

ASSESSMENT DETAILS:
------------------
Submission Time: ${new Date(timestamp).toLocaleString()}
Session ID: ${sessionId}
Total Questions Answered: ${responses.length}

RESPONSES:
----------${responseText}

=====================================
This assessment was submitted through the Video Learning Assessment system.
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.DESTINATION_EMAIL,
      subject: emailSubject,
      text: emailBody
    };

    // Send email
    await transporter.sendMail(mailOptions);

    res.status(200).json({ 
      message: 'Assessment submitted successfully',
      sessionId: sessionId
    });

  } catch (error) {
    console.error('Error submitting assessment:', error);
    res.status(500).json({ error: 'Failed to submit assessment. Please try again.' });
  }
};

module.exports = {
  submitAssessment
};