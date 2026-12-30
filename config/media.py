import re

from django.http import HttpResponse
from django.views.static import serve

CHUNK_SIZE = 64 * 1024


def read_part(file, length):
    """Dosyanın bulunduğu yerden itibaren en fazla length bayt okur."""
    while length > 0:
        chunk = file.read(min(CHUNK_SIZE, length))
        if not chunk:
            break
        length -= len(chunk)
        yield chunk


def serve_media(request, path, document_root=None):
    """Şarkı ve görselleri sunar. Django'nun serve görünümünden farkı, dosyanın bir
    bölümünü isteyen Range başlığını desteklemesi; tarayıcı ileri sarmak için bunu kullanıyor."""
    response = serve(request, path, document_root)
    if response.status_code != 200:
        return response
    response['Accept-Ranges'] = 'bytes'

    match = re.fullmatch(r'bytes=([0-9]{0,18})-([0-9]{0,18})', request.headers.get('Range', ''))
    if request.method != 'GET' or not match or not any(match.groups()):
        return response
    # Dosya bu arada değiştiyse eski parçayla karışmasın, baştan gönder
    if request.headers.get('If-Range', response['Last-Modified']) != response['Last-Modified']:
        return response

    size = int(response['Content-Length'])
    first, last = match.groups()
    if first:
        start = int(first)
        end = min(int(last), size - 1) if last else size - 1
        if last and int(last) < start:
            return response  # Geçersiz aralık yok sayılır
    else:
        # "bytes=-500" son 500 bayt demek
        start = max(size - int(last), 0)
        end = size - 1

    if start >= size:
        response.close()
        return HttpResponse(status=416, headers={'Content-Range': f'bytes */{size}'})

    file = response.file_to_stream
    file.seek(start)
    length = end - start + 1
    response.streaming_content = read_part(file, length)
    response.status_code = 206
    response['Content-Length'] = str(length)
    response['Content-Range'] = f'bytes {start}-{end}/{size}'
    return response
