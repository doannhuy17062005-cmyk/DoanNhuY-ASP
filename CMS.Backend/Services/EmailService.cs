using System.Net;
using System.Net.Mail;
using CMS.Backend.Models;
using Microsoft.Extensions.Options;

namespace CMS.Backend.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _settings;

        public EmailService(
            IOptions<EmailSettings> options
        )
        {
            _settings = options.Value;
        }

        public async Task SendEmailAsync(
            string toEmail,
            string subject,
            string htmlBody
        )
        {
            using var smtpClient =
                new SmtpClient(
                    _settings.SmtpServer,
                    _settings.SmtpPort
                );

            smtpClient.EnableSsl = true;
            smtpClient.UseDefaultCredentials = false;

            smtpClient.Credentials =
                new NetworkCredential(
                    _settings.Username,
                    _settings.Password
                );

            using var mailMessage =
                new MailMessage
                {
                    From = new MailAddress(
                        _settings.SenderEmail,
                        _settings.SenderName
                    ),

                    Subject = subject,
                    Body = htmlBody,
                    IsBodyHtml = true
                };

            mailMessage.To.Add(toEmail);

            await smtpClient.SendMailAsync(
                mailMessage
            );
        }
    }
}