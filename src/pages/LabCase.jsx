// A real exercise from a home lab (29 Dec 2026). Unlike the scenarios, this is not invented data.
import { Printer } from 'lucide-react'
import { PageHeader, Table, Code, btn } from '../components/ui'
import s00 from '../assets/lab/00-baseline.png'
import sWho from '../assets/lab/x-whoami.png'
import sQuery from '../assets/lab/x-query.png'
import sParent from '../assets/lab/x-parent.png'
import sOver from '../assets/lab/x-overview.png'
import sNoise from '../assets/lab/x-noise.png'
import s01 from '../assets/lab/01-agent.png'
import s03 from '../assets/lab/03-pipeline.png'
import s04 from '../assets/lab/04-attack.png'
import s05 from '../assets/lab/05-detection.png'
import s05b from '../assets/lab/05b-finding.png'
import s06a from '../assets/lab/06a-decode.png'
import s06b from '../assets/lab/06b-chain.png'
import s07a from '../assets/lab/07a-contain.png'
import s07b from '../assets/lab/07b-eradicate.png'
import s08 from '../assets/lab/08-recover.png'

const Sec = ({ title, children }) => <section className="mt-6"><h2 className="mb-2 border-b border-line pb-1">{title}</h2>{children}</section>
const Ul = ({ items }) => <ul className="list-disc pl-5">{items.map((t) => <li key={t}>{t}</li>)}</ul>
const Shot = ({ src, n, children }) => (
  <figure className="mt-3 break-inside-avoid">
    <img src={src} alt={children} className="h-auto max-w-full rounded-md border border-line" />
    <figcaption className="mt-1 text-sm text-mute">Figure {n}: {children}</figcaption>
  </figure>
)

export default function LabCase() {
  return (
    <div>
      <div className="no-print">
        <PageHeader title="My lab case">An incident I simulated, detected and responded to in my own Wazuh lab.</PageHeader>
        <button className={`${btn} mb-4`} onClick={() => window.print()}><Printer size={16} />Print / Save as PDF</button>
      </div>
      <article id="report" className="break-words rounded-lg border border-line bg-panel p-5 sm:p-8">
        <h1>Incident report IRS-LAB-001: encoded PowerShell with scheduled task</h1>
        <p className="mt-1 text-sm text-warn">Authorised home-lab exercise with a harmless script. I played both attacker and analyst.</p>
        <div className="mt-3"><Table head={['Field', 'Value']} rows={[
          ['Date', '29 December 2026 (all times IST)'],
          ['Verdict', 'True positive (authorised test)'],
          ['Severity', 'My assessment: High for this behaviour (Wazuh rule level: medium). No real damage in the lab'],
          ['Affected host', 'Windows 11 laptop "LAB-PC", 192.168.245.1, Wazuh agent 002'],
          ['Account', 'LAB-PC\\labuser (administrator, high integrity)'],
          ['Privacy note', 'Computer and user names are replaced with LAB-PC and labuser, and hidden with grey boxes in screenshots.'],
          ['Attacker', 'Kali VM, 192.168.245.128, HTTP port 8000'],
          ['Tools', 'Wazuh 5.0.0 (agent rc3), manager 192.168.245.136, Sysmon 15.31 (SwiftOnSecurity config)'],
          ['Status', 'Contained, eradicated and recovered'],
        ]} /></div>

        <Sec title="Summary">
          <p>A hidden, encoded PowerShell process downloaded <b>update.ps1</b> from the Kali machine, ran it, and created the scheduled task <b>IRLab-UpdateCheck</b> to run it at every sign-in. The whole chain took about 1.5 seconds. It was launched from an administrator PowerShell window to stand in for a real entry point such as a phishing document.</p>
        </Sec>

        <Sec title="Preparation">
          <p>At the start the laptop had a running Wazuh agent but no Sysmon, and PowerShell and Sysmon logs were not being collected. I installed Sysmon (Microsoft signature checked), added both event channels to the agent, enabled PowerShell script block logging and confirmed that a test <b>whoami</b> reached Wazuh.</p>
          <Shot src={s00} n={1}>Baseline at 15:08, before Sysmon was installed: no findings in the last 24 hours.</Shot>
          <Shot src={s01} n={2}>Windows agent 002 is active; the Kali agent is disconnected.</Shot>
          <Shot src={s03} n={3}>Test event in Discover, showing the log pipeline works.</Shot>
        </Sec>

        <Sec title="Attack simulation">
          <Shot src={s04} n={4}>Simulation started at 16:03:51. The proof file and scheduled task confirm it ran.</Shot>
        </Sec>

        <Sec title="Timeline">
          <Table head={['Time', 'Event', 'Source']} rows={[
            ['16:03:51.287', 'PowerShell 11860 starts hidden encoded PowerShell 18376', 'Sysmon 1'],
            ['16:03:52.608', '18376 connects to 192.168.245.128:8000', 'Sysmon 3'],
            ['16:03:52.617', 'C:\\Users\\Public\\IRLab\\update.ps1 written', 'Sysmon 11'],
            ['16:03:52.688', 'whoami.exe (PID 13516) runs', 'Sysmon 1'],
            ['16:03:52.741', 'HOSTNAME.EXE (PID 13524) runs', 'Sysmon 1'],
            ['16:03:52.807', 'schtasks.exe (PID 28088) creates IRLab-UpdateCheck', 'Sysmon 1'],
            ['16:03:58', 'Wazuh raises a medium finding for the scheduled task (dashboard time)', 'Wazuh finding'],
            ['about 16:10', 'Attack processes found by searching events', 'Analyst'],
            ['about 16:22', 'Evidence saved and attacker address blocked', 'Analyst'],
            ['about 16:23', 'Task, folder and proof file removed', 'Analyst'],
            ['about 16:25', 'Recovery checks passed; lab block removed', 'Analyst'],
            ['about 16:51', 'Finding reviewed in wazuh-findings-v5*', 'Analyst'],
          ]} />
        </Sec>

        <Sec title="Detection and investigation">
          <p>Wazuh <b>detected the scheduled task automatically</b>. I did not check findings at first: I located the activity by manual hunting and reviewed the finding after recovery. My hunt in Discover (index wazuh-events-v5*) was:</p>
          <Code>{`wazuh.agent.id : "002" and process.name : ("powershell.exe" or "schtasks.exe")`}</Code>
          <Shot src={s05} n={5}>PowerShell and schtasks events around the attack time.</Shot>
          <h3 className="mt-4">The Wazuh finding</h3>
          <Table head={['Field', 'Value']} rows={[
            ['Rule', 'Scheduled task created with schtasks.exe (Sysmon)'],
            ['Rule ID', 'e2643007-d130-58a2-a54d-1f42826abfd5'],
            ['Level / status', 'medium / experimental'],
            ['MITRE', 'T1053.005 (Execution, Persistence, Privilege Escalation)'],
          ]} />
          <Shot src={s05b} n={6}>Two findings match the four process names searched: this attack, and a Lenovo software task.</Shot>
          <p className="mt-3">The Lenovo finding (15:49:11) also shows schtasks creating a task, but its parent is LenovoNow.Task.exe in Program Files. I assess it as likely legitimate (a false positive); I did not verify the file signature. Same kind of command, different verdict: the parent process is what separates them.</p>
          <Shot src={sWho} n={7}>whoami events in Discover: my 15:15 pipeline test, and the one run by the downloaded script (dashboard time 16:03:58).</Shot>
          <p className="mt-3">I then opened the events, decoded the Base64 command without running it, and followed the PowerShell process by its Sysmon ProcessGuid to see its network, file and child-process events.</p>
          <Shot src={s06a} n={8}>Decoded command. The process IDs printed under it belong to the schtasks child (28088), whose parent is 18376.</Shot>
          <Shot src={s06b} n={9}>Full process chain for PowerShell 18376.</Shot>
          <h3 className="mt-4">A false lead I ruled out</h3>
          <p>The first schtasks event I opened was a /query with a plain PowerShell parent. It was my own check that the task existed, not the attack.</p>
          <Shot src={sQuery} n={10}>The /query command line.</Shot>
          <Shot src={sParent} n={11}>Its parent: an ordinary interactive PowerShell (PID 11860).</Shot>
          <h3 className="mt-4">Why it is a true positive</h3>
          <Ul items={['PowerShell ran hidden with an encoded command', 'It downloaded a script from another machine and ran it immediately', 'It created a sign-in scheduled task (persistence)', 'It ran discovery commands (whoami, hostname)']} />
          <h3 className="mt-4">Things that could have misled me</h3>
          <Ul items={[
            'A schtasks /query event was my own verification, not the attack. The attack event used /create.',
            'user.id S-1-5-18 is the Sysmon service that wrote the log. The actor was LAB-PC\\labuser.',
            '__PSScriptPolicyTest_*.ps1 is a temporary file PowerShell creates itself.',
            'The dashboard @timestamp did not match the Sysmon UtcTime (a few seconds apart), so the timeline uses UtcTime.',
          ]} />
        </Sec>

        <Sec title="Indicators and MITRE ATT&CK">
          <Table head={['Indicator', 'Value']} rows={[
            ['Address', '192.168.245.128:8000'], ['File', 'C:\\Users\\Public\\IRLab\\update.ps1'],
            ['Task', 'IRLab-UpdateCheck (on logon)'], ['Command pattern', 'powershell.exe -NoP -W Hidden -Enc …'],
          ]} />
          <div className="mt-3"><Table head={['Technique', 'Seen as']} rows={[
            ['T1059.001 PowerShell', 'Script execution'], ['T1027 Obfuscated Files or Information', 'Base64 command'],
            ['T1105 Ingress Tool Transfer', 'update.ps1 download'], ['T1053.005 Scheduled Task', 'IRLab-UpdateCheck'],
            ['T1033 System Owner/User Discovery', 'whoami'], ['T1082 System Information Discovery', 'hostname'],
          ]} /></div>
        </Sec>

        <Sec title="Containment">
          <p>Before changing anything I copied the script, exported the task and the Sysmon log, and hashed all three. Then I blocked outbound traffic to the attacker address. I did not capture memory or isolate the whole host.</p>
          <Shot src={s07a} n={12}>Evidence hashes and failed connection after the block.</Shot>
          <div className="mt-3"><Table mono head={['Evidence', 'SHA-256']} rows={[
            ['sysmon.evtx', 'C7E9A26449E47F77B86BB15B55E1908544A855A5719174E4E219FD153EE737C7'],
            ['task.xml', '3A8D1F59C3791ABA7610FB9A4CDD53DCA75B350577CF045A22A40FF7701B8B38'],
            ['update.ps1', '6B24932AEF223C5B8596DD4719B716FFCA81A9B9FDD1423C129B06DE278EC127'],
          ]} /></div>
        </Sec>

        <Sec title="Eradication">
          <p>I deleted the scheduled task, the IRLab folder and the proof file, and verified that each was gone.</p>
          <Shot src={s07b} n={13}>All three checks return False.</Shot>
        </Sec>

        <Sec title="Recovery">
          <p>No new connections to 192.168.245.128:8000 were logged after 16:05. I removed the firewall block because the address is my own lab VM. Sysmon and the Wazuh agent stayed running.</p>
          <Shot src={s08} n={14}>Zero new connections; both services running.</Shot>
        </Sec>

        <Sec title="All investigations from this session">
          <p>After the incident I looked at what else Wazuh had flagged on the laptop.</p>
          <div className="mt-3"><Table head={['Time', 'What was flagged', 'Level', 'Verdict']} rows={[
            ['15:14', 'Files searched for passwords (PowerShell)', 'high', 'False positive'],
            ['15:44', 'Malicious URL or domain detected', 'high', 'False positive (authorised software)'],
            ['15:49', 'Lenovo software creating a scheduled task', 'not checked', 'Likely false positive'],
            ['16:03', 'IRLab-UpdateCheck scheduled task (this incident)', 'medium', 'True positive (authorised test)'],
          ]} /></div>
          <Shot src={sOver} n={15}>Findings at 16:43: 2 high, 563 medium, 39 low, 53 informational. I did not review them all.</Shot>
          <Shot src={sNoise} n={16}>Noise example: Zoom.exe writing its own settings to the registry also appears in findings.</Shot>

          <h3 className="mt-5">Investigation 2: "Files searched for passwords"</h3>
          <p>Rule 09bcdfa0-3bb5-52f5-9962-d694dc8fff48 (T1552.001) matched this PowerShell script block:</p>
          <Code><span className="whitespace-pre-wrap break-all">{`$f = Join-Path $env:TEMP ([IO.Path]::GetRandomFileName()); secedit /export /cfg $f; Get-Content $f | Select-String PasswordHistorySize; Remove-Item $f`}</span></Code>
          <p className="mt-2">It reads one policy setting, not passwords. I checked who started PowerShell 28092:</p>
          <Code>{`UtcTime: 2026-12-29 09:44:22.174
User: NT AUTHORITY\\SYSTEM
ParentImage: C:\\Program Files (x86)\\ossec-agent\\wazuh-agent.exe`}</Code>
          <p className="mt-2"><b>Verdict: false positive.</b> The Wazuh agent ran it, most likely its configuration assessment after the restart.</p>

          <h3 className="mt-5">Investigation 3: "Malicious URL or domain detected"</h3>
          <p>Rule 69a73be5-307f-5c23-a95a-00da35f3d6ac. remoting_network.exe (Chrome Remote Desktop) looked up remotedesktop-pa.googleapis.com. The Emerging Threats Open feed tags the domain as a remote access tool.</p>
          <Code>{`Get-AuthenticodeSignature ...\\remoting_network.exe
Status : Valid
Signer : CN=Google LLC`}</Code>
          <p className="mt-2"><b>Verdict: false positive (authorised software).</b> The signature is valid and I confirmed that I installed it myself. A signature alone would not be enough, because attackers also abuse genuine remote access tools. Still to do: review the device list at remotedesktop.google.com/access.</p>

          <h3 className="mt-5">Investigation 4: Lenovo scheduled task</h3>
          <p>schtasks created LenovoNowQuarterlyLaunch, started by LenovoNow.Task.exe in Program Files (see the findings screenshot above). <b>Verdict: likely false positive.</b> I did not verify the file signature.</p>
        </Sec>

        <Sec title="Command cheat sheet">
          <p>Commands ran in <b>Windows PowerShell as Administrator</b>. In the Wazuh dashboard I only typed search queries. &lt;…&gt; marks a value to fill in.</p>
          <h3 className="mt-4">Event IDs</h3>
          <Table head={['ID', 'Source', 'Meaning', 'What I saw']} rows={[
            ['1', 'Sysmon', 'A program started', 'powershell, whoami, hostname, schtasks'],
            ['3', 'Sysmon', 'Network connection', 'Kali 192.168.245.128:8000'],
            ['11', 'Sysmon', 'A file was created', 'update.ps1'],
            ['22', 'Sysmon', 'DNS query (looking up a website name)', 'Chrome Remote Desktop finding'],
            ['4104', 'PowerShell log', 'Script text was recorded', 'Password-search finding'],
          ]} />
          {[
            ['Setup', [
              ['Get-Service WazuhSvc, Sysmon64', 'Are the services running?'],
              ['Test-NetConnection 192.168.245.136 -Port 1517', 'Can the laptop reach the manager?'],
              ['.\\Sysmon64.exe -accepteula -i sysmonconfig.xml', 'Install Sysmon with a config'],
              ['Restart-Service WazuhSvc', 'Restart the agent after a config change'],
            ]],
            ['Investigation', [
              ["Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1}", 'Read Sysmon "program started" events'],
              ['[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String(<text>))', 'Decode an encoded command without running it'],
              ['Get-AuthenticodeSignature <file>', 'Who signed a file'],
            ]],
            ['Response and recovery', [
              ['Get-FileHash <file>', 'Fingerprint the evidence'],
              ['wevtutil epl Microsoft-Windows-Sysmon/Operational <file.evtx>', 'Save a copy of the log'],
              ['New-NetFirewallRule -DisplayName "IRLab-Block-Attacker" -Direction Outbound -RemoteAddress 192.168.245.128 -Action Block', 'Block the attacker address'],
              ['schtasks /delete /tn IRLab-UpdateCheck /f', 'Remove the malicious task'],
              ['Remove-Item <path> -Recurse -Force', 'Delete files and folders (check the path first)'],
              ['Remove-NetFirewallRule -DisplayName "IRLab-Block-Attacker"', 'Remove the lab block afterwards'],
            ]],
            ['Dashboard queries (Discover)', [
              ['wazuh.agent.id : "002" and process.name : ("powershell.exe" or "schtasks.exe")', 'Index wazuh-events-v5*: all events'],
              ['process.name : ("powershell.exe" or "schtasks.exe" or "whoami.exe" or "HOSTNAME.EXE")', 'Index wazuh-findings-v5*: alerts only'],
            ]],
          ].map(([title, rows]) => (
            <div key={title} className="mt-4">
              <h3>{title}</h3>
              <Table head={['Command', 'What it does']} rows={rows.map(([c, m]) => [<code className="break-all font-mono text-xs">{c}</code>, m])} />
            </div>
          ))}
        </Sec>

        <Sec title="Gaps, lessons and next steps">
          <Ul items={[
            'Without Sysmon and the extra log channels this activity would have been much harder to see.',
            'Check findings first. Wazuh had flagged the task within seconds, while I was still searching raw events.',
            'No finding with powershell.exe as the process appeared, so the hidden encoded command and download were not flagged by my search.',
            'Next: write a Sigma rule (Wazuh 5 format) for hidden encoded PowerShell, and raise the severity when schtasks is started by it.',
            'Next: add memory capture and host isolation to the containment steps.',
            'PowerShell script block logging was enabled but I did not review its events in this case.',
            'The scheduled task was removed before any new sign-in, so its execution was not tested.',
          ]} />
        </Sec>
      </article>
    </div>
  )
}
