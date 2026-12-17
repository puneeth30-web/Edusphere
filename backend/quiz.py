import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")

if api_key:
    genai.configure(api_key=api_key)


def create_fallback_quiz(course, topic, subtopic, description):
    """
    Fallback quiz used when Gemini is unavailable or quota is exceeded.
    """

    desc = description if description else f"learning {subtopic}"

    questions = [
        {
            "question": f"What is the main purpose of learning '{subtopic}'?",
            "options": [
                f"To understand the concepts related to {subtopic}",
                "To completely avoid solving problems",
                "To learn only computer hardware",
                "To replace programming with manual work"
            ],
            "answerIndex": 0,
            "reason": f"The purpose of studying {subtopic} is to understand its concepts and apply them correctly."
        },
        {
            "question": f"Which approach is most appropriate when studying '{subtopic}'?",
            "options": [
                "Understand the concept and practice it with examples",
                "Memorize everything without understanding",
                "Skip examples and practice",
                "Avoid applying the concept"
            ],
            "answerIndex": 0,
            "reason": "Understanding concepts and practicing with examples is an effective way to learn a technical topic."
        },
        {
            "question": f"Why is '{subtopic}' relevant to the topic '{topic}'?",
            "options": [
                f"It helps learners understand an important part of {topic}",
                "It is unrelated to programming",
                "It is used only for designing websites",
                "It is only useful for computer hardware"
            ],
            "answerIndex": 0,
            "reason": f"The subtopic is included as part of the learning content for {topic}."
        },
        {
            "question": "What should a learner do after understanding a new programming concept?",
            "options": [
                "Practice the concept using problems or examples",
                "Never use the concept again",
                "Only memorize its name",
                "Avoid writing any code"
            ],
            "answerIndex": 0,
            "reason": "Practical exercises help reinforce programming concepts and improve problem-solving ability."
        },
        {
            "question": f"Which statement best describes the learning goal for '{subtopic}'?",
            "options": [
                f"Understand the concept and apply it in suitable problems",
                "Learn the topic without understanding its use",
                "Avoid solving problems related to it",
                "Study only theoretical definitions"
            ],
            "answerIndex": 0,
            "reason": f"The learning goal is to understand {subtopic} and apply the knowledge appropriately."
        }
    ]

    return {
        "questions": questions
    }


def get_quiz(course, topic, subtopic, description):

    generation_config = {
        "temperature": 1,
        "top_p": 0.95,
        "top_k": 64,
        "max_output_tokens": 20000,
        "response_mime_type": "application/json",
    }

    safety_settings = [
        {
            "category": "HARM_CATEGORY_HARASSMENT",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
            "category": "HARM_CATEGORY_HATE_SPEECH",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
            "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
        {
            "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
            "threshold": "BLOCK_MEDIUM_AND_ABOVE",
        },
    ]

    try:

        # If API key is unavailable, directly use fallback
        if not api_key:
            print("Gemini API key not found.")
            print("Using fallback quiz.")

            return create_fallback_quiz(
                course,
                topic,
                subtopic,
                description
            )

        model = genai.GenerativeModel(
            model_name="gemini-3.6-flash",
            safety_settings=safety_settings,
            generation_config=generation_config,
            system_instruction="""
You are an AI agent that creates educational quizzes.

Create a multiple-choice quiz based on:
- Course
- Topic
- Subtopic
- Description

Return ONLY valid JSON.

Use this exact structure:

{
    "questions": [
        {
            "question": "Question text",
            "options": [
                "Option A",
                "Option B",
                "Option C",
                "Option D"
            ],
            "answerIndex": 0,
            "reason": "Explanation of the correct answer"
        }
    ]
}

Rules:
- Each question must have exactly 4 options.
- answerIndex must be a number from 0 to 3.
- Questions should test understanding.
- Include calculation questions when appropriate.
- Questions must be relevant to the supplied topic and subtopic.
""",
        )

        prompt = f"""
The user is learning the course: {course}

Topic:
{topic}

Subtopic:
{subtopic}

Description:
{description}

Create an educational multiple-choice quiz.
"""

        print("Generating quiz using Gemini...")

        response = model.generate_content(prompt)

        if not response.text:
            raise Exception("Gemini returned an empty response.")

        quiz_data = json.loads(response.text)

        print("Gemini quiz generated successfully.")

        return quiz_data

    except Exception as e:

        error_message = str(e)

        print("\n===================================")
        print("Gemini quiz generation failed.")
        print(error_message)
        print("===================================")

        # If Gemini quota is exceeded or API fails,
        # use fallback quiz instead.
        print("Using fallback quiz...")

        return create_fallback_quiz(
            course,
            topic,
            subtopic,
            description
        )