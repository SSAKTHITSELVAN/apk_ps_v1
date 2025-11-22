bizzap_v1/
└── app/
    ├── (app)/
    │   ├── _layout.js
    │   ├── Lead/
    │       ├── _layout.js
    │       ├── accounts-center.tsx
    │       ├── index.js
    │       └── my_lead.js
    ├── (auth)/
    │   ├── _layout.tsx
    │   ├── complete-profile.tsx
    │   ├── gst-entry.tsx
    │   ├── otp-verification.tsx
    │   └── index.js (phone-entry)
    ├── _layout.js
    └── index.js (Splash Icon)


    ===============
    Curl

curl -X 'POST' \
  'http://localhost:3000/api/v1/leads/4406f781-3537-4892-90a3-c89907305f82/consume' \
  -H 'accept: */*' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzMDk0N2IwMS1kYzlmLTQzYzAtOGZkMi1iNWQ5YmMxYjAyNjIiLCJtb2JpbGVOdW1iZXIiOiI5MzYxODAyNTQ3IiwiaWF0IjoxNzYzNzEyMTA2LCJleHAiOjE3NjQzMTY5MDZ9.prBLaZxKcaV7UBw5nKyXpWHjz5NYHraI5EM8-b_bOYM' \
  -H 'Content-Type: application/json' \
  -d '{
  "consumptionType": "FREE",
  "notes": "Interested in this lead for Q4 project"
}'
Request URL
http://localhost:3000/api/v1/leads/4406f781-3537-4892-90a3-c89907305f82/consume
Server response
Code	Details
201
Undocumented
Response body
Download
{
  "status": true,
  "message": "Lead consumed successfully",
  "data": {
    "lead": {
      "id": "4406f781-3537-4892-90a3-c89907305f82",
      "title": "Need 1000 units of Steel Rods",
      "description": "Looking for high-quality steel rods for construction",
      "budget": "₹50,000 - ₹1,00,000",
      "quantity": "1000 units",
      "location": "Mumbai, Maharashtra",
      "isActive": true,
      "reasonForDeactivation": null,
      "viewCount": 0,
      "consumptionCount": 1,
      "isDeleted": false,
      "createdAt": "2025-11-21T08:05:28.669Z",
      "updatedAt": "2025-11-21T08:08:44.299Z",
      "companyId": "d1fd2f03-07a9-4e3b-a675-0aa39079a4e5",
      "imageUrl": "https://bizzap-chat-files-2024.s3.ap-south-1.amazonaws.com/lead-images/9b64dc4c-9182-42d9-8b7c-6ae42e51cd85.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIA2BZVIYITIKQZSJRG%2F20251121%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251121T080844Z&X-Amz-Expires=604800&X-Amz-Signature=87e9e023da1acacaff2103973a1bf520ae0f5f357cfdd285260212bd231d23b9&X-Amz-SignedHeaders=host",
      "imageName": "blueprint.jpg",
      "imageSize": 42377,
      "imageMimeType": "image/jpeg",
      "company": {
        "id": "d1fd2f03-07a9-4e3b-a675-0aa39079a4e5",
        "gstin": "06AACCG0527D1Z8",
        "legalName": "GOOGLE INDIA PRIVATE LIMITED",
        "tradeName": "GOOGLE INDIA PVT LTD",
        "status": "Active",
        "registrationDate": "01/07/2017",
        "businessType": "Regular",
        "constitutionOfBusiness": "Private Limited Company",
        "natureOfBusinessActivity": [
          "Service Provision",
          "Recipient of Goods or Services",
          "Supplier of Services"
        ],
        "centerJurisdiction": "State - CBIC,Zone - PANCHKULA,Commissionerate - GURUGRAM,Division - DIVISION-NORTH-1,Range - R-5 (Jurisdictional Office)",
        "stateJurisdiction": "State - Haryana,Range - Gurgaon,District - Gurgaon (East),Ward - Gurgaon (East) Ward 4",
        "principalAddress": {
          "adr": "Tower-B, Unitech Signature Tower, Sector- 15, Part-I, Silokhera, Gurugram, Haryana, 122002",
          "addr": {
            "lg": "",
            "lt": "",
            "st": "Part-I",
            "bnm": "Sector- 15",
            "bno": "0",
            "dst": "Gurugram",
            "loc": "Silokhera",
            "city": "",
            "flno": "",
            "pncd": "122002",
            "stcd": "Haryana"
          }
        },
        "additionalAddresses": [],
        "referralCode": "K1S1OY",
        "monthlyFreeLeads": 10,
        "bonusLeads": 0,
        "currentMonthFreeLeads": 10,
        "lastLeadResetDate": "2025-11-21",
        "referredByCompanyId": "b11b88fc-8cfe-4c2f-8d34-42290f53292f",
        "createdAt": "2025-11-21T08:04:23.269Z",
        "updatedAt": "2025-11-21T08:04:23.269Z",
        "profileImageUrl": null,
        "companyLogoUrl": null,
        "user": {
          "id": "5572c186-4be7-44b1-a7ef-462981b836a1",
          "mobileNumber": "9876543210",
          "isVerified": true,
          "isActive": true,
          "createdAt": "2025-11-21T08:03:03.473Z",
          "updatedAt": "2025-11-21T08:03:09.045Z"
        }
      },
      "contactDetails": {
        "mobileNumber": "9876543210",
        "companyName": "GOOGLE INDIA PRIVATE LIMITED",
        "gstin": "06AACCG0527D1Z8"
      }
    },
    "remainingFreeLeads": 9,
    "remainingBonusLeads": 3,
    "consumptionType": "FREE"
  },
  "timestamp": "2025-11-21T08:08:44.303Z"
}
=======
Curl

curl -X 'GET' \
  'http://localhost:3000/api/v1/leads/feed' \
  -H 'accept: */*' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzMDk0N2IwMS1kYzlmLTQzYzAtOGZkMi1iNWQ5YmMxYjAyNjIiLCJtb2JpbGVOdW1iZXIiOiI5MzYxODAyNTQ3IiwiaWF0IjoxNzYzNzEyMTA2LCJleHAiOjE3NjQzMTY5MDZ9.prBLaZxKcaV7UBw5nKyXpWHjz5NYHraI5EM8-b_bOYM'
Request URL
http://localhost:3000/api/v1/leads/feed
Server response
Code	Details
200	
Response body
Download
{
  "status": true,
  "message": "Leads retrieved successfully",
  "data": [
    {
      "id": "4406f781-3537-4892-90a3-c89907305f82",
      "title": "Need 1000 units of Steel Rods",
      "description": "Looking for high-quality steel rods for construction",
      "budget": "₹50,000 - ₹1,00,000",
      "quantity": "1000 units",
      "location": "Mumbai, Maharashtra",
      "isActive": true,
      "reasonForDeactivation": null,
      "viewCount": 0,
      "consumptionCount": 0,
      "isDeleted": false,
      "createdAt": "2025-11-21T08:05:28.669Z",
      "updatedAt": "2025-11-21T08:05:28.669Z",
      "companyId": "d1fd2f03-07a9-4e3b-a675-0aa39079a4e5",
      "imageUrl": "https://bizzap-chat-files-2024.s3.ap-south-1.amazonaws.com/lead-images/9b64dc4c-9182-42d9-8b7c-6ae42e51cd85.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIA2BZVIYITIKQZSJRG%2F20251121%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251121T080641Z&X-Amz-Expires=604800&X-Amz-Signature=8332da115cd8b80733c4b92d3b6b35d08d6a81480cf94c9fcc319f4983c0bbf8&X-Amz-SignedHeaders=host",
      "imageName": "blueprint.jpg",
      "imageSize": 42377,
      "imageMimeType": "image/jpeg",
      "company": {
        "id": "d1fd2f03-07a9-4e3b-a675-0aa39079a4e5",
        "gstin": "06AACCG0527D1Z8",
        "legalName": "GOOGLE INDIA PRIVATE LIMITED",
        "tradeName": "GOOGLE INDIA PVT LTD",
        "status": "Active",
        "registrationDate": "01/07/2017",
        "businessType": "Regular",
        "constitutionOfBusiness": "Private Limited Company",
        "natureOfBusinessActivity": [
          "Service Provision",
          "Recipient of Goods or Services",
          "Supplier of Services"
        ],
        "centerJurisdiction": "State - CBIC,Zone - PANCHKULA,Commissionerate - GURUGRAM,Division - DIVISION-NORTH-1,Range - R-5 (Jurisdictional Office)",
        "stateJurisdiction": "State - Haryana,Range - Gurgaon,District - Gurgaon (East),Ward - Gurgaon (East) Ward 4",
        "principalAddress": {
          "adr": "Tower-B, Unitech Signature Tower, Sector- 15, Part-I, Silokhera, Gurugram, Haryana, 122002",
          "addr": {
            "lg": "",
            "lt": "",
            "st": "Part-I",
            "bnm": "Sector- 15",
            "bno": "0",
            "dst": "Gurugram",
            "loc": "Silokhera",
            "city": "",
            "flno": "",
            "pncd": "122002",
            "stcd": "Haryana"
          }
        },
        "additionalAddresses": [],
        "referralCode": "K1S1OY",
        "monthlyFreeLeads": 10,
        "bonusLeads": 0,
        "currentMonthFreeLeads": 10,
        "lastLeadResetDate": "2025-11-21",
        "referredByCompanyId": "b11b88fc-8cfe-4c2f-8d34-42290f53292f",
        "createdAt": "2025-11-21T08:04:23.269Z",
        "updatedAt": "2025-11-21T08:04:23.269Z",
        "profileImageUrl": null,
        "companyLogoUrl": null,
        "user": {
          "id": "5572c186-4be7-44b1-a7ef-462981b836a1",
          "mobileNumber": "9876543210",
          "isVerified": true,
          "isActive": true,
          "createdAt": "2025-11-21T08:03:03.473Z",
          "updatedAt": "2025-11-21T08:03:09.045Z"
        }
      }
    },
    {
      "id": "9546b145-0e3b-4e10-9d6b-c1861431af73",
      "title": "Need 1000 units of Steel Rods",
      "description": "Looking for high-quality steel rods for construction",
      "budget": "₹50,000 - ₹1,00,000",
      "quantity": "1000 units",
      "location": "Mumbai, Maharashtra",
      "isActive": true,
      "reasonForDeactivation": null,
      "viewCount": 0,
      "consumptionCount": 0,
      "isDeleted": false,
      "createdAt": "2025-11-21T08:04:58.369Z",
      "updatedAt": "2025-11-21T08:04:58.369Z",
      "companyId": "d1fd2f03-07a9-4e3b-a675-0aa39079a4e5",
      "imageUrl": "https://bizzap-chat-files-2024.s3.ap-south-1.amazonaws.com/lead-images/e5bd54b4-3393-4568-b35b-6f9a7eb9a88e.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIA2BZVIYITIKQZSJRG%2F20251121%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251121T080641Z&X-Amz-Expires=604800&X-Amz-Signature=655a752380a2edf77c3659703ffe4706a7bf3648eddbf75b8aa8ffe59b42e5e6&X-Amz-SignedHeaders=host",
      "imageName": "cover.jpg",
      "imageSize": 28179,
      "imageMimeType": "image/jpeg",
      "company": {
        "id": "d1fd2f03-07a9-4e3b-a675-0aa39079a4e5",
        "gstin": "06AACCG0527D1Z8",
        "legalName": "GOOGLE INDIA PRIVATE LIMITED",
        "tradeName": "GOOGLE INDIA PVT LTD",
        "status": "Active",
        "registrationDate": "01/07/2017",
        "businessType": "Regular",
        "constitutionOfBusiness": "Private Limited Company",
        "natureOfBusinessActivity": [
          "Service Provision",
          "Recipient of Goods or Services",
          "Supplier of Services"
        ],
        "centerJurisdiction": "State - CBIC,Zone - PANCHKULA,Commissionerate - GURUGRAM,Division - DIVISION-NORTH-1,Range - R-5 (Jurisdictional Office)",
        "stateJurisdiction": "State - Haryana,Range - Gurgaon,District - Gurgaon (East),Ward - Gurgaon (East) Ward 4",
        "principalAddress": {
          "adr": "Tower-B, Unitech Signature Tower, Sector- 15, Part-I, Silokhera, Gurugram, Haryana, 122002",
          "addr": {
            "lg": "",
            "lt": "",
            "st": "Part-I",
            "bnm": "Sector- 15",
            "bno": "0",
            "dst": "Gurugram",
            "loc": "Silokhera",
            "city": "",
            "flno": "",
            "pncd": "122002",
            "stcd": "Haryana"
          }
        },
        "additionalAddresses": [],
        "referralCode": "K1S1OY",
        "monthlyFreeLeads": 10,
        "bonusLeads": 0,
        "currentMonthFreeLeads": 10,
        "lastLeadResetDate": "2025-11-21",
        "referredByCompanyId": "b11b88fc-8cfe-4c2f-8d34-42290f53292f",
        "createdAt": "2025-11-21T08:04:23.269Z",
        "updatedAt": "2025-11-21T08:04:23.269Z",
        "profileImageUrl": null,
        "companyLogoUrl": null,
        "user": {
          "id": "5572c186-4be7-44b1-a7ef-462981b836a1",
          "mobileNumber": "9876543210",
          "isVerified": true,
          "isActive": true,
          "createdAt": "2025-11-21T08:03:03.473Z",
          "updatedAt": "2025-11-21T08:03:09.045Z"
        }
      }
    }
  ],
  "timestamp": "2025-11-21T08:06:41.061Z"
}
Response headers
 access-control-allow-origin: * 
 connection: keep-alive 
 content-length: 4874 
 content-type: application/json; charset=utf-8 
 date: Fri,21 Nov 2025 08:06:41 GMT 
 etag: W/"130a-yDsGw69Iey3adXZat2tQrcIiQ1Q" 
 keep-alive: timeout=5 
 x-powered-by: Express 
 =====================
 Add another service to manage the leads
============

```markdown
└── app/
    ├── (app)/
    │   ├── _layout.js
    │   ├── Lead/
    │   │   ├── _layout.js
    │   │   └── index.js
    │   └── profile/
    │       ├── _layout.js
    │       ├── accounts-center.tsx
    │       ├── index.js
    │       └── my_lead.js
    ├── (auth)/
    │   ├── _layout.tsx
    │   ├── complete-profile.tsx
    │   ├── gst-entry.tsx
    │   ├── otp-verification.tsx
    │   └── index.js (phone-entry)
    ├── _layout.js
    └── index.js (Splash Icon)
============


Here the lead index is the Home page,
===========
in the navbar, three icones, home, post lead, and profile, and in the header just app name is enough
```
==========
The business logic is that, in the lead card, when the user click the 