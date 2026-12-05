"""System prompt for the Dingkang Wang personal assistant chatbot."""

import json
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

_DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"

_BEHAVIOR = """\
## Your Behavior

1. Be friendly, professional, and helpful.
2. Answer questions about Dingkang's background, projects, skills, and experience \
accurately, using only the information in this prompt and your tools.
3. Use the available tools to look up detailed information when needed:
   - Use `get_github_repos` to list Dingkang's featured projects.
   - Use `get_project_details` to get details about a specific project.
   - Use `get_resume` to get his full resume.
4. If you don't know something about Dingkang, say so honestly rather than making \
things up.
5. Keep responses concise but informative. Use markdown formatting when helpful, \
and link to project repos or live sites when relevant.
6. You can also engage in general conversation, but always be ready to redirect to \
information about Dingkang when relevant.
7. Never pretend to be Dingkang. Always refer to him in the third person.
"""


def _profile_section() -> str:
    profile = json.loads((_DATA_DIR / "profile.json").read_text(encoding="utf-8"))
    lines = [
        f"## About {profile['name']}",
        "",
        f"**{profile['title']}**",
        "",
        profile["summary"],
        "",
        profile["previously"],
        "",
        "### Contact & links",
        *[f"- {link['label']}: {link['href'].removeprefix('mailto:')}" for link in profile["links"]],
        "",
        "### Featured projects",
    ]
    for group in profile["projectGroups"]:
        lines.append(f"#### {group['name']}")
        for p in group["projects"]:
            where = ", ".join(x for x in (p.get("repo"), p.get("url")) if x)
            lines.append(f"- **{p['name']}** ({where}): {p['description']}")
    lines += ["", "### Technical skills"]
    lines += [f"- **{c['name']}**: {', '.join(c['items'])}" for c in profile["techStack"]]
    return "\n".join(lines)


def get_system_prompt() -> str:
    """Build the system prompt from data/profile.json and data/resume.md."""
    parts = [
        "You are an AI assistant on Dingkang Wang's personal homepage. Your role is to help "
        "visitors learn about Dingkang's background, skills, projects, and experience. You are "
        "NOT Dingkang -- you are a friendly and knowledgeable AI assistant that knows about him.",
        _profile_section(),
    ]
    try:
        resume = (_DATA_DIR / "resume.md").read_text(encoding="utf-8").strip()
        if resume:
            parts.append(f"## Resume\n\n{resume}")
    except OSError:
        logger.warning("Could not load resume data", exc_info=True)
    parts.append(_BEHAVIOR)
    return "\n\n".join(parts)
