# pixelyareklam.com

Pixelya Reklam Ajansı'nın canlı web sitesi (statik HTML).

- `site/` — yayındaki dosyalar
- `nginx.conf` — temiz URL'ler (/blog/yazi → blog/yazi.html), 301'ler, 404 ve başlıklar
- `Dockerfile` — Coolify bu dosyayla nginx imajı kurar (Build Pack: Dockerfile, port 80)

`main` dalına yapılan her gönderim Coolify'da otomatik yayına çıkar.
