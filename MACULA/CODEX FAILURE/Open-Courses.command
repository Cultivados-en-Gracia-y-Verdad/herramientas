#!/bin/zsh
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ "${1:-}" != "--check" ]]; then
  umask 077
  logdir="${0:A:h}/macula-advisory-desk/.local"
  mkdir -p "$logdir"
  exec > >(tee "$logdir/CGV-Courses.log") 2>&1
fi
python3 - "$@" <<'PY'
"""Local launcher for the installed CGV Reader and its course service."""
import json
import os
from pathlib import Path
import signal
import socket
import subprocess
import sys
import time
from urllib.request import build_opener, ProxyHandler

github = Path.home() / 'Nextcloud/Documents/GitHub'
reader = github / 'cgv-reader'
data = github / 'cgv-data'
env = dict(os.environ, CGV_DATA_PATH=str(data), CGV_COURSE_PORT='1430')
url = 'http://localhost:1423/#c'
http = build_opener(ProxyHandler({}))
children = []

def listening(port):
    try:
        with socket.create_connection(('127.0.0.1',port),timeout=.5):
            return True
    except OSError:
        return False

def owns_port(port, folder):
    info = subprocess.run(['lsof','-nP','-a','-iTCP:'+str(port),'-sTCP:LISTEN','-Fp'],
                          text=True, capture_output=True)
    for line in info.stdout.splitlines():
        if line.startswith('p') and line[1:].isdigit():
            paths = subprocess.run(['lsof','-a','-p',line[1:],'-d','cwd','-Fn'],
                                   text=True,capture_output=True)
            if 'n'+str(folder) in paths.stdout.splitlines():
                return True
    return False

def reader_check():
    with http.open('http://127.0.0.1:1423/src/observer/book-assets.ts',timeout=10) as response:
        content = response.read().decode()
    if not all(str(data)+'/advisories/macula/'+book+'.macula-advisory.json' in content
               for book in ('filemon','2juan','judas')):
        raise RuntimeError('The open Reader uses another dataset. Close its Terminal window and reopen Open-Courses.')

def start(name, port, folder, task, check=False):
    if listening(port):
        if not owns_port(port,folder):
            raise RuntimeError(f'Another application occupies port {port}. Nothing was stopped.')
        print(name+' is already open.',flush=True)
        return
    if check:
        print(name+' is stopped. The launcher will start it.',flush=True)
        return
    print('Starting '+name+'…',flush=True)
    process = subprocess.Popen(['npm','run',task], cwd=reader, env=env,
                               stdin=subprocess.DEVNULL,start_new_session=True)
    children.append(process)
    for _ in range(180):
        if process.poll() is not None:
            raise RuntimeError(name+' stopped during startup. See the message above.')
        if listening(port) and owns_port(port,folder):
            return
        time.sleep(.25)
    raise RuntimeError(name+' did not start within 45 seconds.')

def stop(*args):
    raise KeyboardInterrupt

def main(check):
    if not (reader/'scripts/course-service.mjs').is_file():
        raise RuntimeError('CGV Reader was not found at '+str(reader))
    for book in ('filemon','2juan','judas'):
        for suffix in ('.json','.manifest.json'):
            if not (data/'advisories/macula'/(book+'.macula-advisory'+suffix)).is_file():
                raise RuntimeError('Missing published file for '+book+'. Check the cgv-data checkout.')
    start('Reader',1423,reader/'apps/reader','dev',check)
    if listening(1423):
        reader_check()
    start('Course service',1430,reader,'courses:serve',check)
    if check:
        return
    print('\nOpen Compiler and select a book. Starting the apps does not generate a course.',flush=True)
    print('Leave this window open. Control-C stops only the processes started here.',flush=True)
    subprocess.run(['open',url],check=True)
    while children:
        if any(p.poll() is not None for p in children):
            raise RuntimeError('A service stopped. See the message above.')
        time.sleep(1)

if __name__=='__main__':
    for sig in (signal.SIGHUP,signal.SIGTERM):
        signal.signal(sig,stop)
    try:
        main('--check' in sys.argv)
    except KeyboardInterrupt:
        print('Closing courses.')
    except Exception as error:
        print('Courses could not open:',error,file=sys.stderr)
        sys.exit(1)
    finally:
        for process in children:
            if process.poll() is None:
                try:
                    os.killpg(process.pid,signal.SIGTERM)
                except ProcessLookupError:
                    pass
PY
result=$?
if [[ $result != 0 && -t 0 && "${1:-}" != "--check" ]]; then
  echo "Startup failed. Details saved in $logdir/CGV-Courses.log"
  read -r "?Press Return to close."
fi
exit $result
