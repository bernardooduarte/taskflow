"use client";
import { useEffect, useState } from "react";

export default function Sidebar({ username }) {
    const [repos, setRepos] = useState([]);

    useEffect(() => {
        if (!username) return;
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=5`)
            .then((r) => r.json())
            .then((data) => setRepos(Array.isArray(data) ? data : []))
            .catch(() => setRepos([]));
    }, [username]);

    return (
        <aside className="w-64 bg-gray-900 p-6 space-y-4 border-r border-gray-800">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                Seus Repositórios
            </h2>
            <ul className="space-y-2">
                {repos.map((repo) => (
                    <li key={repo.id}>
                        <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-400 hover:text-blue-300 transition truncate block"
                        >
                            {repo.name}
                        </a>
                        <span className="text-xs text-gray-500">{repo.language}</span>
                    </li>
                ))}
            </ul>
        </aside>
    );
}