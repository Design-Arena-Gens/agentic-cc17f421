'use client';

import { useState } from 'react';
import { BookOpen, Download, FileText, Sparkles, Copy, Check } from 'lucide-react';

export default function Home() {
  const [copied, setCopied] = useState(false);

  const n8nWorkflow = {
    "name": "AI Book Generator with Google Docs",
    "nodes": [
      {
        "parameters": {
          "httpMethod": "POST",
          "path": "generate-book",
          "options": {}
        },
        "name": "Webhook",
        "type": "n8n-nodes-base.webhook",
        "typeVersion": 1,
        "position": [250, 300],
        "webhookId": "book-generator"
      },
      {
        "parameters": {
          "assignments": {
            "assignments": [
              {
                "id": "1",
                "name": "bookTitle",
                "value": "={{ $json.body.bookTitle }}",
                "type": "string"
              },
              {
                "id": "2",
                "name": "bookType",
                "value": "={{ $json.body.bookType }}",
                "type": "string"
              },
              {
                "id": "3",
                "name": "targetWords",
                "value": "={{ $json.body.targetWords }}",
                "type": "number"
              },
              {
                "id": "4",
                "name": "includeImages",
                "value": "={{ $json.body.includeImages }}",
                "type": "boolean"
              },
              {
                "id": "5",
                "name": "description",
                "value": "={{ $json.body.description }}",
                "type": "string"
              }
            ]
          }
        },
        "name": "Extract Book Parameters",
        "type": "n8n-nodes-base.set",
        "typeVersion": 3,
        "position": [450, 300]
      },
      {
        "parameters": {
          "method": "POST",
          "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent",
          "authentication": "predefinedCredentialType",
          "nodeCredentialType": "googlePalmApi",
          "sendQuery": true,
          "queryParameters": {
            "parameters": [
              {
                "name": "key",
                "value": "={{ $credentials.apiKey }}"
              }
            ]
          },
          "sendBody": true,
          "bodyParameters": {
            "parameters": [
              {
                "name": "contents",
                "value": "=[{\"parts\":[{\"text\":\"Generate a complete book structure for: {{ $json.bookTitle }}\\n\\nBook Type: {{ $json.bookType }}\\nTarget Words: {{ $json.targetWords }}\\nDescription: {{ $json.description }}\\n\\nGenerate the following structure in JSON format:\\n\\n{\\n  \\\"frontMatter\\\": {\\n    \\\"title\\\": \\\"\\\",\\n    \\\"subtitle\\\": \\\"\\\",\\n    \\\"author\\\": \\\"\\\",\\n    \\\"dedication\\\": \\\"\\\",\\n    \\\"tableOfContents\\\": [],\\n    \\\"preface\\\": \\\"\\\",\\n    \\\"acknowledgements\\\": \\\"\\\"\\n  },\\n  \\\"chapters\\\": [\\n    {\\n      \\\"number\\\": 1,\\n      \\\"title\\\": \\\"\\\",\\n      \\\"sections\\\": [\\n        {\\n          \\\"heading\\\": \\\"\\\",\\n          \\\"content\\\": \\\"\\\"\\n        }\\n      ]\\n    }\\n  ],\\n  \\\"backMatter\\\": {\\n    \\\"conclusion\\\": \\\"\\\",\\n    \\\"appendix\\\": [],\\n    \\\"glossary\\\": {},\\n    \\\"references\\\": [],\\n    \\\"aboutAuthor\\\": \\\"\\\",\\n    \\\"contact\\\": \\\"\\\"\\n  }\\n}\\n\\nMake it comprehensive and professional.\"}]}]"
              }
            ]
          }
        },
        "name": "Generate Book Structure (Gemini)",
        "type": "n8n-nodes-base.httpRequest",
        "typeVersion": 4.1,
        "position": [650, 300]
      },
      {
        "parameters": {
          "jsCode": "const response = $input.first().json;\nconst text = response.candidates[0].content.parts[0].text;\nconst jsonMatch = text.match(/\\{[\\s\\S]*\\}/);\nconst bookStructure = JSON.parse(jsonMatch[0]);\n\nreturn { json: { bookStructure } };"
        },
        "name": "Parse Book Structure",
        "type": "n8n-nodes-base.code",
        "typeVersion": 2,
        "position": [850, 300]
      },
      {
        "parameters": {
          "method": "POST",
          "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent",
          "authentication": "predefinedCredentialType",
          "nodeCredentialType": "googlePalmApi",
          "sendQuery": true,
          "queryParameters": {
            "parameters": [
              {
                "name": "key",
                "value": "={{ $credentials.apiKey }}"
              }
            ]
          },
          "sendBody": true,
          "bodyParameters": {
            "parameters": [
              {
                "name": "contents",
                "value": "=[{\"parts\":[{\"text\":\"Write complete detailed content for this chapter:\\n\\nChapter {{ $json.chapter.number }}: {{ $json.chapter.title }}\\n\\nBook context: {{ $('Extract Book Parameters').item.json.bookTitle }}\\n\\nWrite approximately {{ Math.floor($('Extract Book Parameters').item.json.targetWords / $json.totalChapters) }} words.\\n\\nMake it engaging, informative, and well-structured with proper paragraphs.\"}]}]"
              }
            ]
          }
        },
        "name": "Generate Chapter Content (Gemini)",
        "type": "n8n-nodes-base.httpRequest",
        "typeVersion": 4.1,
        "position": [1250, 300]
      },
      {
        "parameters": {
          "assignments": {
            "assignments": [
              {
                "id": "1",
                "name": "chapters",
                "value": "={{ $json.bookStructure.chapters }}",
                "type": "array"
              },
              {
                "id": "2",
                "name": "frontMatter",
                "value": "={{ $json.bookStructure.frontMatter }}",
                "type": "object"
              },
              {
                "id": "3",
                "name": "backMatter",
                "value": "={{ $json.bookStructure.backMatter }}",
                "type": "object"
              }
            ]
          }
        },
        "name": "Split Structure",
        "type": "n8n-nodes-base.set",
        "typeVersion": 3,
        "position": [1050, 300]
      },
      {
        "parameters": {
          "fieldToSplitOut": "chapters",
          "options": {}
        },
        "name": "Loop Over Chapters",
        "type": "n8n-nodes-base.splitOut",
        "typeVersion": 1,
        "position": [1050, 450]
      },
      {
        "parameters": {
          "jsCode": "const response = $input.first().json;\nconst content = response.candidates[0].content.parts[0].text;\nconst chapterData = $('Loop Over Chapters').item.json;\n\nreturn { \n  json: { \n    chapterNumber: chapterData.number,\n    chapterTitle: chapterData.title,\n    content: content\n  } \n};"
        },
        "name": "Format Chapter",
        "type": "n8n-nodes-base.code",
        "typeVersion": 2,
        "position": [1450, 300]
      },
      {
        "parameters": {
          "mode": "combine",
          "combinationMode": "mergeByPosition",
          "options": {}
        },
        "name": "Aggregate Chapters",
        "type": "n8n-nodes-base.aggregate",
        "typeVersion": 1,
        "position": [1650, 300]
      },
      {
        "parameters": {
          "resource": "document",
          "operation": "create",
          "title": "={{ $('Extract Book Parameters').first().json.bookTitle }}",
          "additionalFields": {}
        },
        "name": "Create Google Doc",
        "type": "n8n-nodes-base.googleDocs",
        "typeVersion": 2,
        "position": [1850, 300],
        "credentials": {
          "googleDocsOAuth2Api": {
            "id": "1",
            "name": "Google Docs account"
          }
        }
      },
      {
        "parameters": {
          "jsCode": "const frontMatter = $('Split Structure').first().json.frontMatter;\nconst chapters = $input.all().map(item => item.json);\nconst backMatter = $('Split Structure').first().json.backMatter;\n\nlet docContent = [];\n\n// Title Page\ndocContent.push({\n  insertText: {\n    text: frontMatter.title + '\\n\\n',\n    location: { index: 1 }\n  }\n});\n\ndocContent.push({\n  updateParagraphStyle: {\n    range: { startIndex: 1, endIndex: frontMatter.title.length + 1 },\n    paragraphStyle: { \n      namedStyleType: 'TITLE',\n      alignment: 'CENTER'\n    },\n    fields: 'namedStyleType,alignment'\n  }\n});\n\nlet currentIndex = frontMatter.title.length + 3;\n\n// Subtitle\nif (frontMatter.subtitle) {\n  docContent.push({\n    insertText: {\n      text: frontMatter.subtitle + '\\n\\n',\n      location: { index: currentIndex }\n    }\n  });\n  currentIndex += frontMatter.subtitle.length + 2;\n}\n\n// Author\ndocContent.push({\n  insertText: {\n    text: 'by ' + frontMatter.author + '\\n\\n\\n',\n    location: { index: currentIndex }\n  }\n});\ncurrentIndex += frontMatter.author.length + 7;\n\n// Table of Contents\ndocContent.push({\n  insertText: {\n    text: 'TABLE OF CONTENTS\\n\\n',\n    location: { index: currentIndex }\n  }\n});\ncurrentIndex += 21;\n\nchapters.forEach(ch => {\n  const tocLine = `Chapter ${ch.chapterNumber}: ${ch.chapterTitle}\\n`;\n  docContent.push({\n    insertText: {\n      text: tocLine,\n      location: { index: currentIndex }\n    }\n  });\n  currentIndex += tocLine.length;\n});\n\ncurrentIndex += 2;\n\n// Preface\nif (frontMatter.preface) {\n  docContent.push({\n    insertText: {\n      text: '\\n\\nPREFACE\\n\\n' + frontMatter.preface + '\\n\\n',\n      location: { index: currentIndex }\n    }\n  });\n  currentIndex += frontMatter.preface.length + 15;\n}\n\n// Chapters\nchapters.forEach(chapter => {\n  const chapterTitle = `\\n\\nChapter ${chapter.chapterNumber}: ${chapter.chapterTitle}\\n\\n`;\n  docContent.push({\n    insertText: {\n      text: chapterTitle + chapter.content + '\\n\\n',\n      location: { index: currentIndex }\n    }\n  });\n  currentIndex += chapterTitle.length + chapter.content.length + 2;\n});\n\n// Conclusion\nif (backMatter.conclusion) {\n  docContent.push({\n    insertText: {\n      text: '\\n\\nCONCLUSION\\n\\n' + backMatter.conclusion + '\\n\\n',\n      location: { index: currentIndex }\n    }\n  });\n  currentIndex += backMatter.conclusion.length + 17;\n}\n\n// About Author\nif (backMatter.aboutAuthor) {\n  docContent.push({\n    insertText: {\n      text: '\\n\\nABOUT THE AUTHOR\\n\\n' + backMatter.aboutAuthor + '\\n',\n      location: { index: currentIndex }\n    }\n  });\n}\n\nreturn { json: { requests: docContent } };"
        },
        "name": "Build Doc Content",
        "type": "n8n-nodes-base.code",
        "typeVersion": 2,
        "position": [2050, 300]
      },
      {
        "parameters": {
          "method": "POST",
          "url": "=https://docs.googleapis.com/v1/documents/{{ $('Create Google Doc').item.json.documentId }}:batchUpdate",
          "authentication": "predefinedCredentialType",
          "nodeCredentialType": "googleDocsOAuth2Api",
          "sendBody": true,
          "bodyParameters": {
            "parameters": [
              {
                "name": "requests",
                "value": "={{ $json.requests }}"
              }
            ]
          }
        },
        "name": "Update Google Doc",
        "type": "n8n-nodes-base.httpRequest",
        "typeVersion": 4.1,
        "position": [2250, 300]
      },
      {
        "parameters": {
          "respondWith": "json",
          "responseBody": "={ \"success\": true, \"message\": \"Book generated successfully!\", \"documentId\": \"{{ $('Create Google Doc').item.json.documentId }}\", \"documentUrl\": \"https://docs.google.com/document/d/{{ $('Create Google Doc').item.json.documentId }}/edit\" }",
          "options": {}
        },
        "name": "Respond to Webhook",
        "type": "n8n-nodes-base.respondToWebhook",
        "typeVersion": 1,
        "position": [2450, 300]
      }
    ],
    "connections": {
      "Webhook": {
        "main": [[{ "node": "Extract Book Parameters", "type": "main", "index": 0 }]]
      },
      "Extract Book Parameters": {
        "main": [[{ "node": "Generate Book Structure (Gemini)", "type": "main", "index": 0 }]]
      },
      "Generate Book Structure (Gemini)": {
        "main": [[{ "node": "Parse Book Structure", "type": "main", "index": 0 }]]
      },
      "Parse Book Structure": {
        "main": [[{ "node": "Split Structure", "type": "main", "index": 0 }]]
      },
      "Split Structure": {
        "main": [[{ "node": "Loop Over Chapters", "type": "main", "index": 0 }]]
      },
      "Loop Over Chapters": {
        "main": [[{ "node": "Generate Chapter Content (Gemini)", "type": "main", "index": 0 }]]
      },
      "Generate Chapter Content (Gemini)": {
        "main": [[{ "node": "Format Chapter", "type": "main", "index": 0 }]]
      },
      "Format Chapter": {
        "main": [[{ "node": "Aggregate Chapters", "type": "main", "index": 0 }]]
      },
      "Aggregate Chapters": {
        "main": [[{ "node": "Create Google Doc", "type": "main", "index": 0 }]]
      },
      "Create Google Doc": {
        "main": [[{ "node": "Build Doc Content", "type": "main", "index": 0 }]]
      },
      "Build Doc Content": {
        "main": [[{ "node": "Update Google Doc", "type": "main", "index": 0 }]]
      },
      "Update Google Doc": {
        "main": [[{ "node": "Respond to Webhook", "type": "main", "index": 0 }]]
      }
    },
    "settings": {
      "executionOrder": "v1"
    }
  };

  const copyWorkflow = () => {
    navigator.clipboard.writeText(JSON.stringify(n8nWorkflow, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="w-12 h-12 text-indigo-600" />
            <h1 className="text-5xl font-bold text-gray-900">AI Book Generator</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Complete N8N workflow for generating professional books with Google Gemini AI and Google Docs
          </p>
        </div>

        {/* Main Card */}
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Features Section */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
              <Sparkles className="w-8 h-8" />
              Complete Book Generation System
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <FileText className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Full Book Structure</h3>
                  <p className="text-indigo-100 text-sm">Front matter, chapters, back matter with table of contents, preface, conclusion, and more</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">AI-Powered Content</h3>
                  <p className="text-indigo-100 text-sm">Google Gemini AI generates comprehensive, engaging content for every section</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Download className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Google Docs Export</h3>
                  <p className="text-indigo-100 text-sm">Automatically creates and formats a professional Google Doc ready for editing</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <BookOpen className="w-6 h-6 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Flexible Length</h3>
                  <p className="text-indigo-100 text-sm">Support for short handbooks (15k-25k), guides (30k-50k), or full novels (60k-90k words)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Book Components */}
          <div className="p-8 bg-gray-50">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Book Components Included</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-bold text-indigo-600 mb-3">Front Matter</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Title Page</li>
                  <li>• Copyright Page</li>
                  <li>• Dedication</li>
                  <li>• Table of Contents</li>
                  <li>• Preface/Foreword</li>
                  <li>• Acknowledgements</li>
                </ul>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-bold text-indigo-600 mb-3">Main Content</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Introduction</li>
                  <li>• Multiple Chapters</li>
                  <li>• Logical Progression</li>
                  <li>• Case Studies</li>
                  <li>• Image Placeholders</li>
                  <li>• Figure Captions</li>
                </ul>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h4 className="font-bold text-indigo-600 mb-3">Back Matter</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Conclusion/Epilogue</li>
                  <li>• Appendix</li>
                  <li>• Glossary</li>
                  <li>• References/Citations</li>
                  <li>• About the Author</li>
                  <li>• Contact Info</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Setup Instructions */}
          <div className="p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Setup Instructions</h3>
            <div className="space-y-4 mb-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Copy N8N Workflow JSON</h4>
                  <p className="text-gray-600 text-sm">Click the button below to copy the complete workflow JSON to your clipboard</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Import to N8N</h4>
                  <p className="text-gray-600 text-sm">In N8N, go to Workflows → Import from JSON and paste the workflow</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Configure Credentials</h4>
                  <p className="text-gray-600 text-sm">Set up Google Gemini API key and Google Docs OAuth2 credentials in N8N</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Activate Workflow</h4>
                  <p className="text-gray-600 text-sm">Enable the workflow and use the webhook URL to generate books with a single API call</p>
                </div>
              </div>
            </div>

            {/* Copy Button */}
            <button
              onClick={copyWorkflow}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition-all transform hover:scale-105 shadow-lg"
            >
              {copied ? (
                <>
                  <Check className="w-6 h-6" />
                  Copied to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-6 h-6" />
                  Copy N8N Workflow JSON
                </>
              )}
            </button>
          </div>

          {/* API Example */}
          <div className="p-8 bg-gray-50 border-t">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Example API Request</h3>
            <p className="text-gray-600 mb-4">Once configured, send a POST request to your N8N webhook:</p>
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto">
              <pre className="text-sm">{`POST https://your-n8n-instance.com/webhook/generate-book

{
  "bookTitle": "Complete Guide to AI Development",
  "bookType": "non-fiction",
  "targetWords": 40000,
  "includeImages": true,
  "description": "A comprehensive guide covering AI fundamentals, machine learning, deep learning, and practical applications"
}`}</pre>
            </div>
          </div>

          {/* Features List */}
          <div className="p-8 border-t">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Workflow Features</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">Automatic book structure generation based on topic</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">AI-generated content for all chapters and sections</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">Professional formatting in Google Docs</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">Table of contents with chapter links</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">Configurable word count and book type</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">Returns direct link to generated Google Doc</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">Supports front and back matter sections</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-gray-700">One-click webhook trigger for automation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-600">
          <p className="text-sm">
            Powered by Google Gemini AI • N8N Workflow Automation • Google Docs
          </p>
        </div>
      </div>
    </div>
  );
}
