import frappe
import json

def create_admin_workspace():
    # Helper to create Number Cards with percentage stats disabled and default empty filters to bypass typing checks
    def get_or_create_number_card(name, label, doc_type):
        if frappe.db.exists("Number Card", name):
            doc = frappe.get_doc("Number Card", name)
            doc.show_percentage_stats = 0
            doc.filters_json = "[]"
            doc.filters_config = "[]"
            doc.dynamic_filters_json = "[]"
            doc.save(ignore_permissions=True)
            frappe.db.commit()
        else:
            doc = frappe.new_doc("Number Card")
            doc.name = name
            doc.label = label
            doc.document_type = doc_type
            doc.function = "Count"
            doc.is_public = 1
            doc.is_standard = 1
            doc.module = "LMS"
            doc.show_percentage_stats = 0
            doc.filters_json = "[]"
            doc.filters_config = "[]"
            doc.dynamic_filters_json = "[]"
            doc.insert(ignore_permissions=True)
            frappe.db.commit()
            print(f"Created Number Card: {name}")
        return name

    # 1. Clean up legacy / existing LMS Dashboard workspace
    if frappe.db.exists("Workspace", "LMS Dashboard"):
        print("Cleaning up old LMS Dashboard workspace...")
        frappe.get_doc("Workspace", "LMS Dashboard").delete()
        frappe.db.commit()
        
    # 2. Make sure our Number Cards are created with filters_json = "[]" and show_percentage_stats = 0
    get_or_create_number_card("Total Courses", "Total Courses", "LMS Course")
    get_or_create_number_card("Total Lessons", "Total Lessons", "Course Lesson")
    get_or_create_number_card("Total Quizzes", "Total Quizzes", "LMS Quiz")
    get_or_create_number_card("Total Batches", "Total Batches", "LMS Batch")

    # Also update the standard "Users" number card in the database
    if frappe.db.exists("Number Card", "Users"):
        frappe.db.set_value("Number Card", "Users", "show_percentage_stats", 0)
        frappe.db.set_value("Number Card", "Users", "filters_json", "[]")
        frappe.db.set_value("Number Card", "Users", "filters_config", "[]")
        frappe.db.set_value("Number Card", "Users", "dynamic_filters_json", "[]")
        frappe.db.commit()

    # 3. Define layout content blocks
    content_blocks = [
        # Main Title Header
        {
            "id": "hdr-main",
            "type": "header",
            "data": {
                "text": "<span class='h3' style='color: var(--text-color); font-weight: bold;'>LMS Management Dashboard</span>",
                "col": 12
            }
        },
        # Stats Row (Number Cards)
        {
            "id": "nc-courses",
            "type": "number_card",
            "data": {
                "number_card_name": "Total Courses",
                "col": 3
            }
        },
        {
            "id": "nc-lessons",
            "type": "number_card",
            "data": {
                "number_card_name": "Total Lessons",
                "col": 3
            }
        },
        {
            "id": "nc-quizzes",
            "type": "number_card",
            "data": {
                "number_card_name": "Total Quizzes",
                "col": 3
            }
        },
        {
            "id": "nc-users",
            "type": "number_card",
            "data": {
                "number_card_name": "Users",
                "col": 3
            }
        },
        # Spacer
        {
            "id": "sp-1",
            "type": "spacer",
            "data": {
                "col": 12
            }
        },
        # Analytics Header
        {
            "id": "hdr-analytics",
            "type": "header",
            "data": {
                "text": "<span class='h4' style='color: var(--text-muted);'>Analytics & Insights</span>",
                "col": 12
            }
        },
        # Row 1: Charts
        {
            "id": "ch-enrollments",
            "type": "chart",
            "data": {
                "chart_name": "Course Enrollments",
                "col": 6
            }
        },
        {
            "id": "ch-lessons-completion",
            "type": "chart",
            "data": {
                "chart_name": "Lesson Completion",
                "col": 6
            }
        },
        # Row 2: Charts
        {
            "id": "ch-certifications",
            "type": "chart",
            "data": {
                "chart_name": "Certification",
                "col": 6
            }
        },
        {
            "id": "ch-logins",
            "type": "chart",
            "data": {
                "chart_name": "Login Activity",
                "col": 6
            }
        }
    ]

    # 4. Create Workspace Document
    doc = frappe.new_doc("Workspace")
    doc.name = "LMS Dashboard"
    doc.label = "LMS Dashboard"
    doc.title = "LMS Dashboard"
    doc.public = 1
    doc.is_hidden = 0
    doc.sequence_id = 0
    doc.standard = 1
    doc.app = "lms"
    doc.content = json.dumps(content_blocks)
    
    # Associate number cards to satisfy link validations
    doc.number_cards = []
    number_cards_list = [
        {"number_card_name": "Total Courses", "label": "Total Courses"},
        {"number_card_name": "Total Lessons", "label": "Total Lessons"},
        {"number_card_name": "Total Quizzes", "label": "Total Quizzes"},
        {"number_card_name": "Users", "label": "Total System Users"}
    ]
    for nc in number_cards_list:
        doc.append("number_cards", nc)
    
    # Associate charts to satisfy link validations
    doc.charts = []
    charts_list = [
        {"chart_name": "Course Enrollments", "label": "Course Enrollments"},
        {"chart_name": "Lesson Completion", "label": "Lesson Completion"},
        {"chart_name": "Certification", "label": "Certification"},
        {"chart_name": "Login Activity", "label": "Login Activity"}
    ]
    for ch in charts_list:
        doc.append("charts", ch)
    
    # Base sidebar items (excluding self-referential workspace link for initial save validation)
    doc.sidebar_items = []
    sidebar_list = [
        {"item_type": "Link", "link_to": "LMS Course", "link_type": "DocType", "label": "LMS Courses (CMS)"},
        {"item_type": "Link", "link_to": "LMS Lead", "link_type": "DocType", "label": "Leads (CRM)"},
        {"item_type": "Link", "link_to": "Course Lesson", "link_type": "DocType", "label": "Lessons"},
        {"item_type": "Link", "link_to": "LMS Quiz", "link_type": "DocType", "label": "Quizzes"},
        {"item_type": "Link", "link_to": "LMS Batch", "link_type": "DocType", "label": "Batches"},
        {"item_type": "Link", "link_to": "User", "link_type": "DocType", "label": "Users"},
        {"item_type": "Link", "link_to": "Role Profile", "link_type": "DocType", "label": "Role Profiles"},
        {"item_type": "Link", "link_to": "LMS Quiz Submission", "link_type": "DocType", "label": "Quiz Submissions"},
        {"item_type": "Link", "link_to": "LMS Certificate", "link_type": "DocType", "label": "Certificates"},
        {"item_type": "Link", "link_to": "LMS Settings", "link_type": "DocType", "label": "LMS Settings"}
    ]
    for item in sidebar_list:
        doc.append("sidebar_items", item)
    
    doc.insert(ignore_permissions=True)
    frappe.db.commit()

    # 5. Now update to add the self-referencing "Dashboard" link using doc.append
    updated_doc = frappe.get_doc("Workspace", "LMS Dashboard")
    updated_doc.append("sidebar_items", {
        "item_type": "Link",
        "link_to": "LMS Dashboard",
        "link_type": "Workspace",
        "label": "Dashboard"
    })
    
    # Sort Dashboard to be the first item in the sidebar and fix idx sequence
    sidebar_items = list(updated_doc.sidebar_items)
    dashboard_item = sidebar_items.pop()
    sidebar_items.insert(0, dashboard_item)
    
    # Explicitly set index sequence to enforce sorting
    for idx, item in enumerate(sidebar_items):
        item.idx = idx + 1
        
    updated_doc.sidebar_items = sidebar_items
    updated_doc.save(ignore_permissions=True)
    frappe.db.commit()
    
    frappe.clear_cache()
    print("New Dashboard Workspace successfully created with Stats Cards, Charts, and sorted Sidebar Navigation!")

create_admin_workspace()
