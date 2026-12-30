using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace DiaLi12Portable
{
    internal static class Program
    {
        private static byte[] _htmlBytes;
        private static TcpListener _listener;
        private static volatile bool _running = true;
        private static string _url;

        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            try
            {
                _htmlBytes = LoadEmbeddedHtml("DiaLi12.index.html");
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Khong the tai du lieu ung dung:\n" + ex.Message,
                    "Loi khoi dong",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return;
            }

            try
            {
                _listener = new TcpListener(IPAddress.Loopback, 0);
                _listener.Start();
                int port = ((IPEndPoint)_listener.LocalEndpoint).Port;
                _url = "http://127.0.0.1:" + port + "/";

                Thread serverThread = new Thread(ServerLoop);
                serverThread.IsBackground = true;
                serverThread.Start();

                OpenBrowser(_url);

                Application.Run(new LauncherForm(_url));
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Khong the khoi chay may chu cuc bo:\n" + ex.Message,
                    "Loi khoi dong",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
            finally
            {
                _running = false;
                try { if (_listener != null) _listener.Stop(); } catch { }
            }
        }

        private static byte[] LoadEmbeddedHtml(string resourceName)
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream stream = asm.GetManifestResourceStream(resourceName))
            {
                if (stream == null)
                {
                    throw new InvalidOperationException("Khong tim thay tai nguyen nhung: " + resourceName);
                }
                using (MemoryStream ms = new MemoryStream())
                {
                    stream.CopyTo(ms);
                    return ms.ToArray();
                }
            }
        }

        private static void ServerLoop()
        {
            while (_running)
            {
                try
                {
                    TcpClient client = _listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(HandleClient, client);
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static void HandleClient(object state)
        {
            using (TcpClient client = (TcpClient)state)
            {
                try
                {
                    client.ReceiveTimeout = 3000;
                    client.SendTimeout = 5000;
                    using (NetworkStream ns = client.GetStream())
                    {
                        byte[] buf = new byte[4096];
                        int read = ns.Read(buf, 0, buf.Length);
                        if (read <= 0) return;

                        string request = Encoding.ASCII.GetString(buf, 0, read);
                        string firstLine = request.Split(new[] { "\r\n", "\n" }, StringSplitOptions.None)[0];
                        string path = "/";
                        string[] parts = firstLine.Split(' ');
                        if (parts.Length >= 2) path = parts[1];

                        if (path.StartsWith("/favicon.ico", StringComparison.OrdinalIgnoreCase))
                        {
                            byte[] noContent = Encoding.ASCII.GetBytes(
                                "HTTP/1.1 204 No Content\r\nConnection: close\r\n\r\n"
                            );
                            ns.Write(noContent, 0, noContent.Length);
                            return;
                        }

                        string header =
                            "HTTP/1.1 200 OK\r\n" +
                            "Content-Type: text/html; charset=utf-8\r\n" +
                            "Content-Length: " + _htmlBytes.Length + "\r\n" +
                            "Cache-Control: no-cache\r\n" +
                            "Connection: close\r\n\r\n";
                        byte[] headerBytes = Encoding.ASCII.GetBytes(header);
                        ns.Write(headerBytes, 0, headerBytes.Length);
                        ns.Write(_htmlBytes, 0, _htmlBytes.Length);
                        ns.Flush();
                    }
                }
                catch
                {
                    // Ignore aborted browser connections
                }
            }
        }

        internal static void OpenBrowser(string url)
        {
            try
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch
            {
                // User can click the button or copy the URL
            }
        }
    }

    internal sealed class LauncherForm : Form
    {
        public LauncherForm(string url)
        {
            Text = "Địa lí 12 HK1 (2026-2027) — Bản Portable";
            ClientSize = new Size(460, 210);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(248, 250, 252);
            Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);

            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = 62,
                BackColor = Color.FromArgb(2, 132, 199),
                Padding = new Padding(16, 10, 16, 10)
            };

            Label title = new Label
            {
                Text = "Ôn tập & Thi thử Địa lí 12 — Học kì 1",
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 12F, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(16, 10)
            };

            Label subtitle = new Label
            {
                Text = "Chuẩn Ma trận GDPT 2018 • 36 lệnh hỏi • 100% chạy offline",
                ForeColor = Color.FromArgb(224, 242, 254),
                Font = new Font("Segoe UI", 8.5F, FontStyle.Regular),
                AutoSize = true,
                Location = new Point(17, 36)
            };

            header.Controls.Add(title);
            header.Controls.Add(subtitle);

            Label statusLabel = new Label
            {
                Text = "● Ứng dụng đang chạy tại địa chỉ:",
                ForeColor = Color.FromArgb(5, 150, 105),
                Font = new Font("Segoe UI", 9.5F, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(18, 78)
            };

            TextBox urlBox = new TextBox
            {
                Text = url,
                ReadOnly = true,
                BorderStyle = BorderStyle.FixedSingle,
                BackColor = Color.White,
                ForeColor = Color.FromArgb(15, 23, 42),
                Font = new Font("Consolas", 10F, FontStyle.Bold),
                Location = new Point(18, 102),
                Width = 424
            };

            Label noteLabel = new Label
            {
                Text = "Giữ cửa sổ này mở khi đang ôn tập/thi thử. Đóng cửa sổ để thoát.",
                ForeColor = Color.FromArgb(100, 116, 139),
                Font = new Font("Segoe UI", 8.5F, FontStyle.Regular),
                AutoSize = true,
                Location = new Point(18, 132)
            };

            Button btnOpen = new Button
            {
                Text = "Mở trên trình duyệt",
                BackColor = Color.FromArgb(2, 132, 199),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9.5F, FontStyle.Bold),
                Size = new Size(185, 36),
                Location = new Point(18, 160),
                Cursor = Cursors.Hand
            };
            btnOpen.FlatAppearance.BorderSize = 0;
            btnOpen.Click += (s, e) => Program.OpenBrowser(url);

            Button btnClose = new Button
            {
                Text = "Thoát ứng dụng",
                BackColor = Color.FromArgb(226, 232, 240),
                ForeColor = Color.FromArgb(51, 65, 85),
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9.5F, FontStyle.Bold),
                Size = new Size(140, 36),
                Location = new Point(302, 160),
                Cursor = Cursors.Hand
            };
            btnClose.FlatAppearance.BorderSize = 0;
            btnClose.Click += (s, e) => Close();

            Controls.Add(header);
            Controls.Add(statusLabel);
            Controls.Add(urlBox);
            Controls.Add(noteLabel);
            Controls.Add(btnOpen);
            Controls.Add(btnClose);
        }
    }
}
