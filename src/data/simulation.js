import { ENCODED, DECODED } from './evidence'

export const steps = [
  { id: 'detection', name: 'Detection', color: '#38bdf8',
    what: 'At 10:16, Wazuh raised a high-severity alert: Microsoft Word started PowerShell with an encoded command on FINANCE-PC-01.',
    why: 'Early detection decides how much damage an attacker can do. This alert is your first sign.',
    hinglish: 'Word ka kaam document dikhana hai, PowerShell chalana nahi. Isliye yeh alert suspicious hai.',
    todo: ['Read the whole alert, not just the title', 'Note host, user, time and rule', 'Assign yourself the ticket and set the priority'],
    tools: ['Wazuh SIEM', 'Sysmon', 'Ticketing system'],
    evidence: [{ title: 'Simulated Wazuh alert (not a live detection)', body: `{
  "timestamp": "2026-12-22T10:16:04+05:30",
  "rule": { "id": "100201", "level": 12,
            "description": "Office application spawned PowerShell with encoded command" },
  "agent": { "name": "FINANCE-PC-01", "ip": "10.20.4.15" },
  "data": { "user": "ABCTECH\\\\rahul",
            "parentImage": "WINWORD.EXE",
            "image": "powershell.exe",
            "commandLine": "powershell.exe -NoP -W Hidden -Enc ${ENCODED.slice(0, 36)}..." },
  "severity": "High"
}` }],
    points: [['Parent is Word', 'Documents should not launch a command tool.'], ['-W Hidden', 'The window is hidden from the user.'], ['-Enc', 'The command is Base64 encoded to hide its meaning.'], ['-NoP', 'Skips the user’s PowerShell profile, common in attack commands.']],
    checklist: ['I read the alert fields', 'I can explain why Word starting PowerShell is unusual', 'I recorded host FINANCE-PC-01 and user rahul', 'I opened ticket IRS-2026-0142 as High'] },

  { id: 'investigation', name: 'Investigation', color: '#22d3ee',
    what: 'Logs show the chain: Outlook → Word → PowerShell → download → scheduled task → outbound connection.',
    why: 'You must prove the alert is real and learn how far it went before acting on guesses.',
    hinglish: 'Sirf alert par bharosa nahi. Logs se kahani jodo: kisne kya chalaya, kab, aur kahan connect kiya.',
    todo: ['Read the process events in time order', 'Decode the command (never run it)', 'Check with IT whether this is an approved script', 'Search other hosts for the same IP address and file hash'],
    tools: ['Sysmon', 'Windows Event Viewer', 'Wazuh search', 'Base64 decoder', 'Threat intelligence'],
    evidence: [
      { title: 'Windows Security Event 4688 (a new process was created)', body: `TimeCreated : 2026-12-22 10:14:02
Computer    : FINANCE-PC-01
Account     : ABCTECH\\rahul
NewProcess  : C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe
ParentProc  : C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE` },
      { title: 'PowerShell Event 4104 (script block logging)', body: `10:14:04  ScriptBlockText: ${DECODED}` },
      { title: 'Sysmon events: 1 process, 3 network, 11 file', body: `10:14:02  EID 1   powershell.exe  PID=7788  PPID=6244 (WINWORD.EXE)  User=ABCTECH\\rahul
10:14:05  EID 3   powershell.exe  10.20.4.15:51532 -> 203.0.113.45:80
10:14:09  EID 11  FileCreate  C:\\Users\\rahul\\AppData\\Roaming\\update.ps1
10:14:31  EID 1   schtasks.exe  PID=8012  PPID=7788  /create /tn OfficeUpdateCheck
10:15:10  EID 3   powershell.exe  10.20.4.15:51540 -> 203.0.113.45:443` },
    ],
    points: [['Process', 'powershell.exe, the program that ran.'], ['Parent process', 'WINWORD.EXE, the program that started it.'], ['Username', 'ABCTECH\\rahul, the account it ran as. This does not prove Rahul intended it.'], ['Hostname', 'FINANCE-PC-01, the machine.'], ['Timestamp', '10:14:02 IST. Put events in order and keep one time zone.']],
    verdict: { question: 'Your verdict on this alert?', options: [
      { label: 'True positive', correct: true, feedback: 'Correct. Office spawning hidden, encoded PowerShell that downloads a script and creates persistence is malicious. IT confirmed no approved script does this.' },
      { label: 'False positive', correct: false, feedback: 'Not this time. Admin scripts can be encoded, but they do not start from an emailed document, contact an unknown IP and add a sign-in task.' },
      { label: 'Close: not enough information', correct: false, feedback: 'When unsure you gather more or escalate; you do not close. Here the Sysmon events already give enough.' }] },
    checklist: ['I followed the parent and child processes', 'I decoded the command without running it', 'I confirmed no approved IT activity explains it', 'I checked other hosts (no other matches in this exercise)', 'I recorded a verdict'] },

  { id: 'containment', name: 'Containment', color: '#fb923c',
    what: 'The alert is confirmed as a true positive. The laptop is still beaconing to 203.0.113.45.',
    why: 'Containment stops the attacker from spreading or taking data while you work out the clean-up.',
    hinglish: 'Laptop ko network se alag karo, par band mat karo. Memory ka evidence switch off karte hi ud jata hai.',
    todo: ['Capture volatile evidence', 'Isolate the endpoint with the EDR', 'Protect Rahul’s account', 'Block the attacker address', 'Tell the incident lead'],
    tools: ['EDR isolation', 'Memory capture tool', 'Firewall', 'Active Directory'],
    evidence: [{ title: 'Simulated containment log', body: `10:27  Memory image captured from FINANCE-PC-01
10:31  Host isolated (only the EDR management channel stays open)
10:33  rahul: sessions revoked, account temporarily disabled
10:35  Firewall rule added: DENY any -> 203.0.113.45` }],
    actions: [['Capture memory and volatile data', 'Saves running processes and connections before they are lost.'], ['Isolate FINANCE-PC-01', 'Cuts it off from the network but keeps it powered on.'], ['Disable account and revoke sessions', 'Stops anyone using Rahul’s sign-in while you check.'], ['Block 203.0.113.45 at firewall and proxy', 'Protects every other machine too.'], ['Notify incident lead and finance manager', 'People need to know and may need to approve actions.']],
    checklist: ['I understand why the laptop stays powered on', 'I verified that beaconing stopped', 'I recorded who did each action and when'] },

  { id: 'eradication', name: 'Eradication', color: '#f87171',
    what: 'The malicious script, the scheduled task and the phishing email still exist and must be removed.',
    why: 'A single leftover item gives the attacker a way back.',
    hinglish: 'Script, task, email sab hatao. Aur baaki jagah bhi check karo ki kuch chhupa toh nahi.',
    todo: ['Save copies of evidence first', 'Remove script, task and document', 'Check other persistence locations', 'Purge the email everywhere', 'Reset credentials'],
    tools: ['EDR', 'Autoruns', 'Task Scheduler', 'Email admin search and purge'],
    evidence: [{ title: 'Persistence check results (simulated)', body: `Scheduled tasks : OfficeUpdateCheck   <-- malicious, remove
Run keys        : no unknown entries
Services        : no new services
Startup folder  : empty
WMI subscriptions: none found
Mailboxes       : Invoice_Q4.docm found in 3 inboxes, opened only by rahul` }],
    checklist: ['Evidence copies and file hashes saved', 'update.ps1 quarantined', 'Scheduled task OfficeUpdateCheck removed', 'Run keys, services, startup and WMI checked', 'Phishing email purged from all mailboxes', 'Rahul’s password reset and MFA re-registered', 'Sender domain blocked'] },

  { id: 'recovery', name: 'Recovery', color: '#34d399',
    what: 'The laptop is rebuilt from a known-good image and returned to Rahul under closer monitoring.',
    why: 'Reimaging is safer than trusting a cleaned machine, and monitoring proves the threat is gone.',
    hinglish: 'Saaf image se system banao, patch karo, aur 7 din tak dhyan se dekho.',
    todo: ['Reimage the laptop', 'Patch Windows and Office', 'Restore user files after scanning them', 'Block macros from the internet', 'Reconnect and monitor'],
    tools: ['Imaging tool', 'Patch management', 'Group Policy', 'Wazuh custom rules'],
    evidence: [{ title: 'Recovery record (simulated)', body: `14:00  Reimaged from gold image, patches applied
14:40  Documents restored from 21 Dec backup and scanned: clean
15:05  Policy applied: block macros in files from the internet
15:10  Reconnected. Enhanced monitoring until 29 Dec` }],
    checklist: ['System reimaged and fully patched', 'Restored files scanned', 'Hardening policy applied', 'Monitoring rule for 203.0.113.45 and Office-to-PowerShell active', 'Rahul confirmed he can work normally'] },

  { id: 'post', name: 'Post-Incident', color: '#a78bfa',
    what: 'The team reviews the incident, records lessons and closes the ticket after monitoring ends.',
    why: 'This is how one incident makes the organisation harder to attack.',
    hinglish: 'Report likho, review karo, aur galti se seekho. Rahul ko blame karna goal nahi hai.',
    todo: ['Write the summary', 'Hold a blame-free review', 'Assign owners to recommendations', 'Close the ticket after the monitoring period'],
    tools: ['Report template', 'Ticketing system', 'Wazuh rule editor'],
    evidence: [{ title: 'Review notes (simulated)', body: `Time to alert from first malicious process : about 2 minutes
Time from alert to isolation               : 15 minutes
What went well   : Sysmon gave a full process chain
What to improve  : macros were allowed; isolation needed manual approval` }],
    checklist: ['I reviewed the final summary below', 'Each recommendation has an owner', 'User awareness session scheduled', 'Closure criteria met: monitoring clean and report approved'] },
]

export const summary = {
  rootCause: 'Rahul opened a macro-enabled attachment from a phishing email, and company policy allowed macros from internet files.',
  impact: 'One endpoint and one user account affected. About 2 KB of host details sent to the attacker. No business files seen leaving and no other hosts affected.',
  recommendations: ['Block macros in files from the internet for everyone', 'Enable attack surface reduction rules that stop Office creating child processes', 'Keep PowerShell script block logging on', 'Allow analysts to isolate High-severity hosts without waiting for approval', 'Run phishing awareness training for finance'],
  lessons: ['Process parent-child monitoring caught the attack quickly', 'Prevention failed at email filtering and macro policy', 'Pre-approved isolation would have saved time'],
}

// total number of items a learner can tick in a step
export const itemCount = (s) => s.checklist.length + (s.actions?.length ?? 0)
