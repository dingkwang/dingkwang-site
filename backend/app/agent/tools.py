"""Custom MCP tools for the Claude agent to retrieve information about Dingkang Wang."""

import json
from pathlib import Path
from typing import Any

from claude_agent_sdk import tool, create_sdk_mcp_server

_DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"


def _load_profile() -> dict[str, Any]:
    return json.loads((_DATA_DIR / "profile.json").read_text(encoding="utf-8"))


def _projects() -> list[dict[str, Any]]:
    return [
        {**project, "category": group["name"]}
        for group in _load_profile()["projectGroups"]
        for project in group["projects"]
    ]


def _text(value: str) -> dict[str, Any]:
    return {"content": [{"type": "text", "text": value}]}


@tool(
    "get_github_repos",
    "Returns Dingkang Wang's featured projects (name, category, description, repo and live URLs). "
    "Use this when the user asks about projects, repositories, courses, or open-source work.",
    {"type": "object", "properties": {}, "required": []},
)
async def get_github_repos(args: dict[str, Any]) -> dict[str, Any]:
    return _text(json.dumps(_projects(), indent=2, ensure_ascii=False))


@tool(
    "get_project_details",
    "Returns information about a specific project by name. "
    "Use this when the user asks for details about a particular project.",
    {
        "type": "object",
        "properties": {
            "project_name": {
                "type": "string",
                "description": "The name of the project to look up.",
            },
        },
        "required": ["project_name"],
    },
)
async def get_project_details(args: dict[str, Any]) -> dict[str, Any]:
    query = str(args.get("project_name", "")).lower().strip()
    projects = _projects()
    if query:
        for project in projects:
            key = project["name"].lower()
            if query == key or query in key or key in query:
                return _text(json.dumps(project, indent=2, ensure_ascii=False))
    available = ", ".join(p["name"] for p in projects)
    return _text(f"Project '{args.get('project_name')}' not found. Available projects: {available}")


@tool(
    "get_resume",
    "Returns Dingkang Wang's full resume and background information including "
    "work experience, skills, and interests. Use this when the user "
    "asks about experience, qualifications, or career history.",
    {"type": "object", "properties": {}, "required": []},
)
async def get_resume(args: dict[str, Any]) -> dict[str, Any]:
    return _text((_DATA_DIR / "resume.md").read_text(encoding="utf-8"))


info_tools_server = create_sdk_mcp_server(
    name="dingkwang_info",
    version="1.0.0",
    tools=[get_github_repos, get_project_details, get_resume],
)
