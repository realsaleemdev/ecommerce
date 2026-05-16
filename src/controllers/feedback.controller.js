import nodemailer from "nodemailer";

/**
 * Feedback endpoint – sends the user's feedback to the store owner via email.
 * Uses Gmail SMTP with an app-password stored in env vars.
 *
 * Required env variables:
 *   FEEDBACK_EMAIL     = saleembinyousaf006@gmail.com
 *   FEEDBACK_EMAIL_PASS = <Gmail App Password>
 */
export const submitFeedback = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res
        .status(400)
        .json({ message: "Name, email, and message are required" });
    }

    const ownerEmail =
      process.env.FEEDBACK_EMAIL || "saleembinyousaf006@gmail.com";
    const appPassword = process.env.FEEDBACK_EMAIL_PASS;

    if (!appPassword) {
      console.error("FEEDBACK_EMAIL_PASS is not set in environment variables");
      return res
        .status(500)
        .json({ message: "Feedback service is not configured" });
    }

    // Create a transporter using Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: ownerEmail,
        pass: appPassword,
      },
    });

    const mailOptions = {
      from: `"E-Commerce Feedback" <${ownerEmail}>`,
      to: ownerEmail,
      replyTo: email.trim(),
      subject: `📩 New Feedback from ${name.trim()}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h2 style="color: #059669; border-bottom: 2px solid #059669; padding-bottom: 10px;">New Customer Feedback</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151; width: 100px;">Name:</td>
              <td style="padding: 8px 0; color: #4b5563;">${name.trim()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #374151;">Email:</td>
              <td style="padding: 8px 0; color: #4b5563;"><a href="mailto:${email.trim()}">${email.trim()}</a></td>
            </tr>
          </table>
          <div style="margin-top: 20px; padding: 15px; background-color: #f3f4f6; border-radius: 6px;">
            <h3 style="margin: 0 0 10px 0; color: #374151;">Message:</h3>
            <p style="color: #4b5563; line-height: 1.6; margin: 0; white-space: pre-wrap;">${message.trim()}</p>
          </div>
          <p style="margin-top: 20px; font-size: 12px; color: #9ca3af;">
            This feedback was submitted from your E-Commerce Store.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: "Feedback sent successfully! Thank you." });
  } catch (error) {
    console.error("submitFeedback error:", error.message);
    res.status(500).json({ message: "Failed to send feedback. Please try again later." });
  }
};
