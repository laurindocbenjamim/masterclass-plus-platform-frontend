export interface TranscriptDownloadSection {
  heading: string;
  body: string;
}

export function downloadLessonTranscript(options: {
  courseTitle: string;
  lessonTitle: string;
  instructorName: string;
  sections: TranscriptDownloadSection[];
}): void {
  const { courseTitle, lessonTitle, instructorName, sections } = options;

  const divider = '='.repeat(64);
  const subDivider = '-'.repeat(64);

  const lines: string[] = [
    divider,
    lessonTitle.toUpperCase(),
    `Course: ${courseTitle}`,
    `Instructor: ${instructorName}`,
    `Exported: ${new Date().toLocaleDateString()}`,
    divider,
    '',
  ];

  sections.forEach((section, index) => {
    if (index > 0) lines.push(subDivider, '');
    lines.push(section.heading, '');
    lines.push(section.body.trim(), '');
  });

  const blob = new Blob([lines.join('\n')], {
    type: 'text/plain;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const slug = lessonTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'lesson';

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${slug}-transcript.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
