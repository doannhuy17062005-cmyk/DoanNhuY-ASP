using CMS.Backend.Models;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;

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
            string receiverEmail,
            string subject,
            string htmlContent
        )
        {
            var email = new MimeMessage();

            email.From.Add(
                new MailboxAddress(
                    _settings.SenderName,
                    _settings.SenderEmail
                )
            );

            email.To.Add(
                MailboxAddress.Parse(receiverEmail)
            );

            email.Subject = subject;

            email.Body = new TextPart("html")
            {
                Text = htmlContent
            };

            using var smtpClient = new SmtpClient();

            await smtpClient.ConnectAsync(
                _settings.Host,
                _settings.Port,
                SecureSocketOptions.StartTls
            );

            await smtpClient.AuthenticateAsync(
                _settings.Username,
                _settings.Password
            );

            await smtpClient.SendAsync(email);

            await smtpClient.DisconnectAsync(true);
        }
    }
}