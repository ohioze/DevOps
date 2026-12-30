// Builds the résumé PDF in the browser. site.js loads jsPDF first, only when someone asks for the file.
function addWrappedText(doc, text, x, y, width, lineHeight = 4.2) {
  const lines = doc.splitTextToSize(text, width);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

function generateResumePdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const left = 14;
  const right = 202;
  const width = right - left;
  let y = 16;
  const blue = [31, 78, 121];
  const dark = [30, 30, 30];

  function section(title) {
    y += 2.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...blue);
    doc.text(title.toUpperCase(), left, y);
    y += 2.2;
    doc.setDrawColor(...blue);
    doc.setLineWidth(0.35);
    doc.line(left, y, right, y);
    y += 5;
  }

  function body(text, size = 9.2) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...dark);
    y = addWrappedText(doc, text, left, y, width, 4.1) + 1.5;
  }

  function bullet(text) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.1);
    doc.setTextColor(...dark);
    doc.text('•', left + 2, y);
    const lines = doc.splitTextToSize(text, width - 7);
    doc.text(lines, left + 7, y);
    y += lines.length * 4.1 + 1;
  }

  function skill(text) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.9);
    doc.setTextColor(...dark);
    y = addWrappedText(doc, text, left, y, width, 3.9) + 1.2;
  }

  function role(title, date) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...dark);
    doc.text(title, left, y, { maxWidth: 140 });
    doc.setTextColor(...blue);
    doc.text(date, right, y, { align: 'right' });
    y += 5.2;
  }

  function pageFooter(page) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(95, 95, 95);
    doc.text('Page ' + page, right, 272, { align: 'right' });
  }

  // Page one header and links
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...blue);
  doc.text('JOHN ISEMEDE', 108, y, { align: 'center' });
  y += 6.5;
  doc.setFontSize(10.2);
  doc.setTextColor(90, 90, 90);
  doc.text('DEVOPS ENGINEER | AWS | TERRAFORM | CI/CD', 108, y, { align: 'center' });
  y += 5.4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...dark);
  doc.text('St. Louis, MO', 108, y, { align: 'center' });
  y += 4.2;
  const links = [
    ['ohioisemede@gmail.com', 'mailto:ohioisemede@gmail.com'],
    ['LinkedIn', 'https://www.linkedin.com/in/john-isemede-/'],
    ['Portfolio', 'https://ohioze.github.io/DevOps/']
  ];
  const separators = ['  |  ', '  |  '];
  let totalWidth = 0;
  links.forEach((item, index) => {
    totalWidth += doc.getTextWidth(item[0]);
    if (index < separators.length) totalWidth += doc.getTextWidth(separators[index]);
  });
  let linkX = 108 - totalWidth / 2;
  for (let i = 0; i < links.length; i++) {
    const [label, url] = links[i];
    const linkWidth = doc.getTextWidth(label);
    doc.setTextColor(...blue);
    doc.text(label, linkX, y);
    doc.link(linkX, y - 3.2, linkWidth, 4, { url });
    linkX += linkWidth;
    if (i < separators.length) {
      doc.setTextColor(...dark);
      doc.text(separators[i], linkX, y);
      linkX += doc.getTextWidth(separators[i]);
    }
  }
  y += 3;

  section('Professional Summary');
  body('DevOps Engineer with hands-on experience building and supporting AWS infrastructure, delivery automation, and production operations. Owns assigned work from infrastructure and automation through testing and production deployment. Experienced with Terraform, Ansible, GitLab CI/CD, Python and Bash, observability, security controls, and release validation in financial services environments.');

  section('Technical Expertise');
  [
    'Cloud Platforms: AWS, Microsoft Azure, AWS Outposts, EC2, VPC, IAM, Systems Manager, CloudWatch, Azure Application Insights, hybrid cloud infrastructure',
    'Infrastructure as Code: Terraform, AWS CloudFormation, Ansible, reusable provisioning patterns, configuration automation, environment standardization',
    'DevSecOps and CI/CD: GitLab CI/CD, Jenkins, GitHub Actions, automated build, test, deployment and validation workflows, release readiness, change management',
    'Automation: Python, Boto3, Bash, PowerShell, YAML, cloud provisioning, deployment automation, patching, compliance and recurring operations',
    'Containers and Platforms: Docker, Kubernetes, Amazon EKS, NGINX, Linux, Windows Server, networking, secure connectivity',
    'Security and Observability: IAM, least privilege, TLS, vulnerability remediation, SOC 2 aligned practices, Datadog, Prometheus, Grafana, ELK, BigPanda'
  ].forEach(skill);

  section('Professional Experience');
  role('LSEG | Senior Associate DevOps Engineer', 'Jul 2025 – Present');
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.8);
  doc.setTextColor(90, 90, 90);
  doc.text('St. Louis, Missouri', left, y);
  y += 4.5;
  [
    'Owned an assigned delivery workflow end to end, from infrastructure and automation through pre-production validation, testing, and production deployment.',
    'Build and support AWS infrastructure using Terraform and Ansible, with changes validated through controlled delivery and operational procedures.',
    'Develop and maintain GitLab CI/CD workflows with review and validation steps that support repeatable releases and production readiness.',
    'Automate cloud operations, patching, and compliance reporting with Python, Boto3, Bash, and related infrastructure tooling.',
    'Build Datadog monitors, dashboards, and alerts integrated with AWS monitoring and incident management signals to support troubleshooting and operational response.',
    'Support cloud and platform operations across EC2, Systems Manager, AWS Outposts, IAM, Linux, Kubernetes, secure connectivity, and TLS.',
    'Contribute to migration of enterprise scheduling workloads from on-premises infrastructure to AWS, supporting rollout and connectivity troubleshooting.'
  ].forEach(bullet);
  pageFooter(1);

  // Page two repeats the name and title, with a page number.
  doc.addPage();
  y = 17;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(90, 90, 90);
  doc.text('JOHN ISEMEDE  |  DEVOPS ENGINEER', right, y, { align: 'right' });
  y += 12;

  section('Selected Delivery Highlights');
  body('Examples of assigned platform work, described without internal system names or operational identifiers.', 9);
  [
    'Improved delivery controls by adding automated review and security checks to software change workflows.',
    'Standardized monitoring configuration through reusable infrastructure code for cloud service alerts.',
    'Automated recurring cloud compliance reporting and organized results for operational review.',
    'Troubleshot secure session access for hybrid cloud infrastructure and improved the reliability of support procedures.',
    'Supported controlled machine image patching through non-production validation and production readiness steps.',
    'Contributed to migration of enterprise scheduling workloads to AWS and helped resolve connectivity issues during rollout.'
  ].forEach(bullet);

  section('Projects and Training');
  [
    'Terraform static site (github.com/ohioze/MYS3BUCKETPROJECT): private S3 bucket behind CloudFront, with validation in GitHub Actions.',
    'Kubernetes rollout restart tool in Go (github.com/ohioze/Figure_Assessment): graceful restarts of matching workloads, with tests and a dry run.',
    'NoroTech side projects and boot camps: Jenkins pipelines with multi-branch builds, EC2, Ansible, and dashboards in Datadog and New Relic.'
  ].forEach(bullet);

  section('Earlier Career');
  role('Air First | Aircraft Maintenance Technician', 'Oct 2020 – Aug 2021');
  role('Nigerian Air Force | Aircraft Maintenance Technician', 'Dec 2018 – Oct 2020');

  section('Education');
  role('University of Salford | B.Eng., Aeronautical Engineering', 'Sep 2014 – Jul 2018');
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.8);
  doc.setTextColor(90, 90, 90);
  doc.text('Salford, United Kingdom', left, y);
  y += 5.5;
  section('Certifications and Training');
  [
    'AWS: AWS Certified Solutions Architect – Associate, 2026',
    'Information Security: Computer Information Technology Information Security Certificate, Dallas College, Dec 2023',
    'Additional Training: Git for Developers, KodeKloud, Sep 2024; Cisco Networking Certification Course, Oct 2022'
  ].forEach(skill);

  pageFooter(2);
  doc.save('John_Isemede_DevOps_Engineer_Resume.pdf');
}
