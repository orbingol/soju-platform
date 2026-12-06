#!/usr/bin/env python3
"""Forward one container-bridge address to Ollama on 127.0.0.1.

The listener binds that address only. The LAN interface is not opened.
"""

from __future__ import annotations

import asyncio
import sys

TARGET_HOST = "127.0.0.1"
TARGET_PORT = 11434


async def _pipe(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    try:
        while True:
            data = await reader.read(65536)
            if not data:
                break
            writer.write(data)
            await writer.drain()
    except (ConnectionError, TimeoutError):
        return
    finally:
        writer.close()


async def _handle(client_reader: asyncio.StreamReader, client_writer: asyncio.StreamWriter) -> None:
    try:
        remote_reader, remote_writer = await asyncio.open_connection(TARGET_HOST, TARGET_PORT)
    except OSError:
        client_writer.close()
        return
    await asyncio.gather(
        _pipe(client_reader, remote_writer),
        _pipe(remote_reader, client_writer),
    )


async def _serve(host: str, port: int) -> None:
    try:
        server = await asyncio.start_server(_handle, host, port)
    except OSError as exc:
        print(f"soju ollama bridge: cannot listen on {host}:{port}: {exc}", file=sys.stderr)
        raise SystemExit(1) from exc
    async with server:
        await server.serve_forever()


def main() -> None:
    if len(sys.argv) != 3:
        print(f"usage: {sys.argv[0]} <bind-address> <port>", file=sys.stderr)
        raise SystemExit(2)
    host = sys.argv[1]
    try:
        port = int(sys.argv[2])
    except ValueError:
        print(f"soju ollama bridge: port must be an integer, got {sys.argv[2]!r}", file=sys.stderr)
        raise SystemExit(2)
    asyncio.run(_serve(host, port))


if __name__ == "__main__":
    main()
