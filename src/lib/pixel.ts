import briefcase from 'pixelarticons/svg/briefcase.svg?raw';
import clock from 'pixelarticons/svg/clock.svg?raw';
import close from 'pixelarticons/svg/close.svg?raw';
import externalLink from 'pixelarticons/svg/external-link.svg?raw';
import folder from 'pixelarticons/svg/folder.svg?raw';
import gitCommit from 'pixelarticons/svg/git-commit.svg?raw';
import gitMerge from 'pixelarticons/svg/git-merge.svg?raw';
import github from 'pixelarticons/svg/github.svg?raw';
import linkedin from 'pixelarticons/svg/linkedin.svg?raw';
import mail from 'pixelarticons/svg/mail.svg?raw';
import menu from 'pixelarticons/svg/menu.svg?raw';
import pen from 'pixelarticons/svg/pen-square.svg?raw';
import search from 'pixelarticons/svg/search.svg?raw';
import server from 'pixelarticons/svg/server.svg?raw';
import trophy from 'pixelarticons/svg/trophy.svg?raw';
import x from 'pixelarticons/svg/x.svg?raw';
import link from 'pixelarticons/svg/link.svg?raw';

export const pixel = { briefcase, clock, close, externalLink, folder, gitCommit, gitMerge, github, linkedin, mail, menu, pen, search, server, trophy, x, link };
export type PixelName = keyof typeof pixel;

const social: Record<string, PixelName> = { email: 'mail', github: 'github', linkedin: 'linkedin', 'x.com': 'x' };
export const socialIcon = (title: string): PixelName => social[title.toLowerCase()] ?? 'link';
