'use client';

import React, { useState } from 'react';
import { Upload, FileText, User, Briefcase, GraduationCap, Award, Mail, Phone, Code, Languages } from 'lucide-react';

interface CVData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
  };
  skills: string[];
  education: string[];
  experience: string[];
  languages: string[];
  certifications: string[];
  keywords: {
    total: number;
    unique: number;
  };
}

export default function CVAnalyzer() {
  const [analyzing, setAnalyzing] = useState(false);
  const [cvData, setCvData] = useState<CVData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeCV = async (text: string): Promise<CVData> => {
    // Extract email
    const emailRegex = /[\w.-]+@[\w.-]+\.\w+/g;
    const emails = text.match(emailRegex) || [];

    // Extract phone numbers
    const phoneRegex = /[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}/g;
    const phones = text.match(phoneRegex) || [];

    // Extract name (usually first few lines)
    const lines = text.split('\n').filter(l => l.trim());
    const possibleName = lines[0] || '';

    // Skills keywords
    const skillKeywords = [
      'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Go',
      'React', 'Next.js', 'Angular', 'Vue', 'Node.js', 'Django', 'Flask', 'Spring', 'Laravel',
      'HTML', 'CSS', 'Tailwind', 'SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis',
      'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'CI/CD',
      'Machine Learning', 'AI', 'Data Science', 'Analysis', 'Agile', 'Scrum'
    ];

    const foundSkills: string[] = [];
    const lowerText = text.toLowerCase();
    skillKeywords.forEach(skill => {
      if (lowerText.includes(skill.toLowerCase())) {
        foundSkills.push(skill);
      }
    });

    // Extract education keywords
    const educationKeywords = ['Bachelor', 'Master', 'PhD', 'Degree', 'University', 'College', 'Diploma', 'Certificate'];
    const education: string[] = [];
    educationKeywords.forEach(keyword => {
      const regex = new RegExp(`[^.]*${keyword}[^.]*\\.?`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        education.push(...matches.map(m => m.trim()));
      }
    });

    // Extract experience keywords
    const experienceKeywords = ['years of experience', 'worked as', 'experience in', 'position', 'role', 'responsibilities'];
    const experience: string[] = [];
    experienceKeywords.forEach(keyword => {
      const regex = new RegExp(`[^.]*${keyword}[^.]*\\.?`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        experience.push(...matches.slice(0, 3).map(m => m.trim()));
      }
    });

    // Extract languages
    const languageKeywords = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Arabic', 'Portuguese', 'Russian', 'Italian'];
    const languages: string[] = [];
    languageKeywords.forEach(lang => {
      if (lowerText.includes(lang.toLowerCase())) {
        languages.push(lang);
      }
    });

    // Extract certifications
    const certKeywords = ['certified', 'certification', 'certificate', 'license'];
    const certifications: string[] = [];
    certKeywords.forEach(keyword => {
      const regex = new RegExp(`[^.]*${keyword}[^.]*\\.?`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        certifications.push(...matches.slice(0, 3).map(m => m.trim()));
      }
    });

    return {
      personalInfo: {
        name: possibleName,
        email: emails[0] || 'Not found',
        phone: phones[0] || 'Not found'
      },
      skills: [...new Set(foundSkills)],
      education: [...new Set(education)].slice(0, 5),
      experience: [...new Set(experience)].slice(0, 5),
      languages: [...new Set(languages)],
      certifications: [...new Set(certifications)].slice(0, 3),
      keywords: {
        total: text.split(/\s+/).length,
        unique: [...new Set(text.toLowerCase().split(/\s+/))].length
      }
    };
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setCvData(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Dynamically import PDF.js
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

      const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' ');
        fullText += pageText + '\n';
      }

      const analyzedData = await analyzeCV(fullText);
      setCvData(analyzedData);
    } catch (err) {
      console.error('Error analyzing PDF:', err);
      setError('Failed to analyze PDF. Please make sure the file is valid.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">CV/Resume Analyzer</h1>
          <p className="text-gray-600">Upload your CV in PDF format to extract and categorize information</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-12 cursor-pointer hover:border-indigo-500 transition-colors">
            <Upload className="w-16 h-16 text-gray-400 mb-4" />
            <span className="text-lg font-medium text-gray-700 mb-2">Upload CV (PDF)</span>
            <span className="text-sm text-gray-500">Click to browse or drag and drop</span>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {analyzing && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Analyzing your CV...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {cvData && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <User className="w-6 h-6 text-indigo-600 mr-2" />
                <h2 className="text-2xl font-bold text-gray-800">Personal Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center">
                  <User className="w-5 h-5 text-gray-400 mr-2" />
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="font-medium">{cvData.personalInfo.name}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Mail className="w-5 h-5 text-gray-400 mr-2" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium text-sm">{cvData.personalInfo.email}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-gray-400 mr-2" />
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="font-medium">{cvData.personalInfo.phone}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <Code className="w-6 h-6 text-indigo-600 mr-2" />
                <h2 className="text-2xl font-bold text-gray-800">Skills & Technologies</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {cvData.skills.length > 0 ? (
                  cvData.skills.map((skill, idx) => (
                    <span key={idx} className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500">No skills detected</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <GraduationCap className="w-6 h-6 text-indigo-600 mr-2" />
                <h2 className="text-2xl font-bold text-gray-800">Education</h2>
              </div>
              {cvData.education.length > 0 ? (
                <ul className="space-y-2">
                  {cvData.education.map((edu, idx) => (
                    <li key={idx} className="text-gray-700 border-l-2 border-indigo-300 pl-3">
                      {edu}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No education information detected</p>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <Briefcase className="w-6 h-6 text-indigo-600 mr-2" />
                <h2 className="text-2xl font-bold text-gray-800">Experience</h2>
              </div>
              {cvData.experience.length > 0 ? (
                <ul className="space-y-2">
                  {cvData.experience.map((exp, idx) => (
                    <li key={idx} className="text-gray-700 border-l-2 border-green-300 pl-3">
                      {exp}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No experience information detected</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <Languages className="w-6 h-6 text-indigo-600 mr-2" />
                  <h2 className="text-xl font-bold text-gray-800">Languages</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cvData.languages.length > 0 ? (
                    cvData.languages.map((lang, idx) => (
                      <span key={idx} className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                        {lang}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500">No languages detected</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <Award className="w-6 h-6 text-indigo-600 mr-2" />
                  <h2 className="text-xl font-bold text-gray-800">Certifications</h2>
                </div>
                {cvData.certifications.length > 0 ? (
                  <ul className="space-y-2">
                    {cvData.certifications.map((cert, idx) => (
                      <li key={idx} className="text-gray-700 text-sm">{cert}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">No certifications detected</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <FileText className="w-6 h-6 text-indigo-600 mr-2" />
                <h2 className="text-xl font-bold text-gray-800">Document Statistics</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Total Words</p>
                  <p className="text-2xl font-bold text-gray-800">{cvData.keywords.total}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Unique Words</p>
                  <p className="text-2xl font-bold text-gray-800">{cvData.keywords.unique}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}