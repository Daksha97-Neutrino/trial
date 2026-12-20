
from flask import Flask, render_template, request, jsonify, session
import random
from collections import Counter

app = Flask(__name__)
app.secret_key = "change-this-to-a-secret-key"

choices = ["stone", "paper", "scissors"]

# Which move defeats another move
counter_move = {
    "stone": "paper",
    "paper": "scissors",
    "scissors": "stone"
}


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/play", methods=["POST"])
def play():

    data = request.get_json()

    player = data.get("choice", "").lower()
    difficulty = data.get("difficulty", "easy").lower()

    if player not in choices:
        return jsonify({"error": "Invalid choice"}), 400

    if difficulty not in ["easy", "medium", "hard"]:
        return jsonify({"error": "Invalid difficulty"}), 400

    history = session.get("history", [])

    # EASY: Random computer choice
    if difficulty == "easy":
        computer = random.choice(choices)

    # MEDIUM: Predict based on recent player moves
    elif difficulty == "medium":

        if history:
            recent = history[-5:]
            predicted = Counter(recent).most_common(1)[0][0]
            computer = counter_move[predicted]
        else:
            computer = random.choice(choices)

    # HARD: Analyze all previous player moves
    else:

        if history:
            most_common = Counter(history).most_common(1)[0][0]
            computer = counter_move[most_common]
        else:
            computer = random.choice(choices)

    # Calculate result
    if player == computer:
        result = "draw"

    elif counter_move[computer] == player:
        result = "win"

    else:
        result = "lose"

    # Save player history
    history.append(player)
    session["history"] = history[-100:]
    session.modified = True

    return jsonify({
        "player": player,
        "computer": computer,
        "result": result,
        "difficulty": difficulty
    })


@app.route("/reset", methods=["POST"])
def reset():

    session.pop("history", None)

    return jsonify({"message": "Game reset successfully"})


if __name__ == "__main__":
    app.run(debug=True)
