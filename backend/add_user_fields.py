import frappe
from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

# Elevate privileges to bypass Guest restrictions
frappe.set_user("Administrator")

print("Registering custom fields on User DocType...")

fields_to_add = [
    {
        "fieldname": "location",
        "label": "Location",
        "fieldtype": "Data",
        "insert_after": "email"
    },
    {
        "fieldname": "mode",
        "label": "Study Mode",
        "fieldtype": "Select",
        "options": "Online\nOffline",
        "insert_after": "location"
    },
    {
        "fieldname": "career_goal",
        "label": "Career Goal",
        "fieldtype": "Data",
        "insert_after": "mode"
    },
    {
        "fieldname": "background",
        "label": "Background",
        "fieldtype": "Text",
        "insert_after": "career_goal"
    },
    {
        "fieldname": "onboarding_complete",
        "label": "Onboarding Complete",
        "fieldtype": "Check",
        "default": "0",
        "insert_after": "background"
    },
    {
        "fieldname": "highest_qualification",
        "label": "Highest Qualification",
        "fieldtype": "Data",
        "insert_after": "onboarding_complete"
    },
    {
        "fieldname": "passing_year",
        "label": "Year of Passing",
        "fieldtype": "Data",
        "insert_after": "highest_qualification"
    },
    {
        "fieldname": "institution",
        "label": "Institution / University",
        "fieldtype": "Data",
        "insert_after": "passing_year"
    },
    {
        "fieldname": "dob",
        "label": "Date of Birth",
        "fieldtype": "Date",
        "insert_after": "institution"
    },
    {
        "fieldname": "gender",
        "label": "Gender",
        "fieldtype": "Select",
        "options": "Male\nFemale\nOther",
        "insert_after": "dob"
    },
    {
        "fieldname": "branch",
        "label": "Branch",
        "fieldtype": "Select",
        "options": "Hyderabad\nSecunderabad\nMumbai\nOther",
        "insert_after": "gender"
    },
    {
        "fieldname": "course_name",
        "label": "Course Name",
        "fieldtype": "Data",
        "insert_after": "branch"
    },
    {
        "fieldname": "passport_photo",
        "label": "Passport Photo",
        "fieldtype": "Long Text",
        "insert_after": "course_name"
    },
    {
        "fieldname": "father_husband_name",
        "label": "Father's / Husband's Name",
        "fieldtype": "Data",
        "insert_after": "passport_photo"
    },
    {
        "fieldname": "local_address",
        "label": "Local Address",
        "fieldtype": "Small Text",
        "insert_after": "father_husband_name"
    },
    {
        "fieldname": "permanent_address",
        "label": "Permanent Address",
        "fieldtype": "Small Text",
        "insert_after": "local_address"
    },
    {
        "fieldname": "phone_number",
        "label": "Phone Number",
        "fieldtype": "Data",
        "insert_after": "permanent_address"
    },
    {
        "fieldname": "nationality",
        "label": "Nationality",
        "fieldtype": "Data",
        "default": "Indian",
        "insert_after": "phone_number"
    },
    {
        "fieldname": "state",
        "label": "State",
        "fieldtype": "Data",
        "insert_after": "nationality"
    },
    {
        "fieldname": "employment_status",
        "label": "Employment Status",
        "fieldtype": "Select",
        "options": "Employed\nUnemployed",
        "insert_after": "state"
    },
    {
        "fieldname": "marital_status",
        "label": "Marital Status",
        "fieldtype": "Select",
        "options": "Married\nUnmarried",
        "insert_after": "employment_status"
    },
    {
        "fieldname": "education_history",
        "label": "Education History",
        "fieldtype": "Long Text",
        "insert_after": "marital_status"
    },
    {
        "fieldname": "place",
        "label": "Place",
        "fieldtype": "Data",
        "insert_after": "education_history"
    },
    {
        "fieldname": "application_date",
        "label": "Application Date",
        "fieldtype": "Date",
        "insert_after": "place"
    },
    {
        "fieldname": "signature",
        "label": "Signature",
        "fieldtype": "Long Text",
        "insert_after": "application_date"
    },
    {
        "fieldname": "registration_number",
        "label": "Registration Number",
        "fieldtype": "Data",
        "insert_after": "signature"
    },
    {
        "fieldname": "receipt_number",
        "label": "Receipt Number",
        "fieldtype": "Data",
        "insert_after": "registration_number"
    },
    {
        "fieldname": "batch_time",
        "label": "Batch Time",
        "fieldtype": "Data",
        "insert_after": "receipt_number"
    },
    {
        "fieldname": "duration",
        "label": "Duration",
        "fieldtype": "Data",
        "insert_after": "batch_time"
    },
    {
        "fieldname": "date_of_admission",
        "label": "Date of Admission",
        "fieldtype": "Date",
        "insert_after": "duration"
    },
    {
        "fieldname": "date_of_commencement",
        "label": "Date of Commencement",
        "fieldtype": "Date",
        "insert_after": "date_of_admission"
    },
    {
        "fieldname": "total_fees",
        "label": "Total Fees",
        "fieldtype": "Float",
        "insert_after": "date_of_commencement"
    },
    {
        "fieldname": "registration_fees",
        "label": "Registration Fees",
        "fieldtype": "Float",
        "insert_after": "total_fees"
    },
    {
        "fieldname": "installment_1",
        "label": "Installment 1",
        "fieldtype": "Float",
        "insert_after": "registration_fees"
    },
    {
        "fieldname": "installment_2",
        "label": "Installment 2",
        "fieldtype": "Float",
        "insert_after": "installment_1"
    },
    {
        "fieldname": "installment_3",
        "label": "Installment 3",
        "fieldtype": "Float",
        "insert_after": "installment_2"
    },
    {
        "fieldname": "installment_4",
        "label": "Installment 4",
        "fieldtype": "Float",
        "insert_after": "installment_3"
    },
    {
        "fieldname": "installment_5",
        "label": "Installment 5",
        "fieldtype": "Float",
        "insert_after": "installment_4"
    },
    {
        "fieldname": "installment_6",
        "label": "Installment 6",
        "fieldtype": "Float",
        "insert_after": "installment_5"
    },
    {
        "fieldname": "installment_7",
        "label": "Installment 7",
        "fieldtype": "Float",
        "insert_after": "installment_6"
    }
]

custom_fields = {"User": []}
for f in fields_to_add:
    # Check if field exists natively in the core User DocType metadata
    has_meta_field = frappe.get_meta("User").has_field(f["fieldname"])
    
    # Check if physical SQL column exists
    has_column = frappe.db.has_column("User", f["fieldname"])
    if not has_column and not has_meta_field:
        # If column is missing, delete metadata record to force creation
        if frappe.db.exists("Custom Field", {"dt": "User", "fieldname": f["fieldname"]}):
            print(f"Deleting metadata for missing SQL column: {f['fieldname']}")
            frappe.db.delete("Custom Field", {"dt": "User", "fieldname": f["fieldname"]})
            frappe.db.commit()

    # Check if field has already been added as a Custom Field
    has_custom_field = frappe.db.exists("Custom Field", {"dt": "User", "fieldname": f["fieldname"]})
    
    if not has_meta_field and not has_custom_field:
        custom_fields["User"].append(f)
        print(f"Queued custom field: {f['fieldname']}")
    else:
        print(f"Skipping custom field (already exists): {f['fieldname']}")

if custom_fields["User"]:
    create_custom_fields(custom_fields)

frappe.clear_cache(doctype="User")
frappe.db.updatedb("User")
frappe.db.commit()
print("All custom fields successfully registered and database table synced!")
