/* LearnVerse content: Ai & machine learning (see js/data/_base.js for the field guide) */
(function () {
  const { ch, yt, link, lc, R, finish } = LV.dataHelpers;

  const category =
  {
    id: "ai",
    name: "AI & Machine Learning",
    short: "AI & ML",
    icon: "🧠",
    accent: "#8b5cf6",
    tagline: "Teach machines to learn, reason and act.",
    topics: [
      {
        id: "what-is-ai-ml",
        title: "What is AI/ML",
        level: "Beginner",
        duration: "3 days",
        summary: "The big picture: what AI, machine learning and deep learning actually mean.",
        explanation: "Artificial intelligence is the broad goal of building computer systems that can do tasks we normally associate with human thinking, like recognising images or understanding language. Machine learning is the most successful way of getting there: instead of writing every rule by hand, we show a program lots of examples and let it learn the patterns itself. Deep learning is a branch of machine learning that uses large neural networks and powers most modern breakthroughs. Machine learning problems usually fall into three families: supervised learning (learning from labelled examples), unsupervised learning (finding structure in unlabelled data) and reinforcement learning (learning by trial and reward). Knowing this map helps you see where every other topic in this category fits.",
        keyPoints: [
          "AI ⊃ Machine Learning ⊃ Deep Learning: each is a subset of the one before.",
          "Machine learning learns patterns from data instead of following hand-written rules.",
          "Supervised learning uses labelled data; unsupervised learning finds hidden structure.",
          "Reinforcement learning learns by taking actions and receiving rewards.",
          "Every model is only as good as the data it learns from.",
        ],
        roadmap: [
          { step: "Learn the vocabulary", detail: "AI, ML, deep learning, model, training, inference, dataset, label." },
          { step: "Brush up the maths", detail: "Basic statistics, probability, vectors and the idea of a function." },
          { step: "Learn Python for data", detail: "Python basics, then NumPy and pandas for working with tables of data." },
          { step: "Train your first model", detail: "Use scikit-learn to train a simple classifier on a public dataset." },
          { step: "Pick a direction", detail: "Choose a next topic: classic ML algorithms, neural networks or LLMs." },
        ],
        resources: [
          ch("ibm", "Short, clear explainers on AI concepts and terminology."),
          ch("krishnaik", "Beginner-friendly ML roadmaps and Python tutorials."),
          ch("deeplearningai", "Courses and talks from the deep learning community."),
        ],
        youtubeSearch: yt("what is ai and machine learning"),
      },
      {
        id: "ml-algorithms",
        title: "ML Algorithms",
        level: "Beginner",
        duration: "3 weeks",
        summary: "Regression, decision trees, k-means and the classic algorithms every ML engineer knows.",
        explanation: "Before deep learning, and still today for most table-shaped data, a handful of classic algorithms do most of the work. Linear regression predicts a number by fitting a line through the data, and logistic regression predicts a yes/no class. Decision trees ask a series of if/else questions, and random forests combine many trees to make more reliable predictions. K-nearest neighbours classifies a point by looking at its closest examples, while k-means groups unlabelled data into clusters. Learning these teaches you the core ideas of training, evaluating and avoiding overfitting.",
        keyPoints: [
          "Regression predicts numbers; classification predicts categories.",
          "Decision trees are easy to explain; random forests and gradient boosting are more accurate.",
          "K-means is unsupervised: it groups similar points without labels.",
          "Always split data into training and test sets to measure real performance.",
          "Overfitting means memorising the training data instead of learning general patterns.",
          "Feature scaling and cleaning often matter more than the choice of algorithm.",
        ],
        roadmap: [
          { step: "Linear & logistic regression", detail: "Understand loss functions and gradient descent with one feature." },
          { step: "Trees and ensembles", detail: "Decision trees, random forests and an introduction to gradient boosting." },
          { step: "Distance-based methods", detail: "K-nearest neighbours for classification and k-means for clustering." },
          { step: "Evaluate models", detail: "Accuracy, precision, recall, F1, confusion matrices and cross-validation." },
          { step: "End-to-end project", detail: "Clean a Kaggle dataset, compare three algorithms and explain your choice." },
        ],
        resources: [
          ch("statquest", "Famously clear, step-by-step explanations of each algorithm."),
          ch("krishnaik", "Hands-on Python implementations and full ML playlists."),
          ch("ibm", "Quick overviews comparing algorithms and when to use them."),
        ],
        youtubeSearch: yt("machine learning algorithms explained"),
      },
      {
        id: "neural-networks",
        title: "Neural Networks",
        level: "Intermediate",
        duration: "3 weeks",
        summary: "Layers of simple units that together learn to recognise images, speech and text.",
        explanation: "A neural network is made of layers of small units called neurons, each of which multiplies its inputs by weights, adds them up and passes the result through an activation function. Stacking many layers lets the network learn very complex patterns, from edges in an image up to whole objects. The network starts with random weights and learns by comparing its predictions with the right answers using a loss function. Backpropagation then works out how much each weight contributed to the error, and an optimiser nudges every weight to reduce it. Repeating this over many examples is what “training” means.",
        keyPoints: [
          "A neuron computes activation(weights · inputs + bias).",
          "Non-linear activations like ReLU let networks learn complex shapes.",
          "Backpropagation uses the chain rule to find how each weight affects the loss.",
          "Optimisers such as SGD and Adam decide how big each update is.",
          "CNNs suit images; RNNs and transformers suit sequences.",
        ],
        roadmap: [
          { step: "Build intuition", detail: "Watch a visual explanation of neurons, layers and gradient descent." },
          { step: "Code a network from scratch", detail: "Forward pass and backprop for a tiny 2-layer network in NumPy." },
          { step: "Use PyTorch", detail: "Train a digit classifier on MNIST with nn.Module and an optimiser." },
          { step: "Learn CNNs", detail: "Convolutions, pooling and training an image classifier." },
          { step: "Tune and regularise", detail: "Learning rates, batch size, dropout and early stopping." },
        ],
        resources: [
          ch("3blue1brown", "Beautiful visual intuition for how networks learn."),
          ch("karpathy", "Build networks from scratch in code, step by step."),
          ch("statquest", "Neural network maths broken into small, clear pieces."),
        ],
        youtubeSearch: yt("neural networks explained"),
      },
      {
        id: "llms",
        title: "Large Language Models",
        level: "Intermediate",
        duration: "2 weeks",
        summary: "How models that read and write text work, from tokens to transformers.",
        explanation: "A large language model is a neural network trained on enormous amounts of text to predict the next word, or more precisely the next token. Text is first split into tokens and turned into vectors called embeddings. The model uses the transformer architecture, whose attention mechanism lets every word look at every other word to understand context. After this pre-training, models are usually refined with instruction tuning and human feedback so they follow requests helpfully. Understanding these basics helps you use LLMs well and know their limits, such as making up confident but wrong answers.",
        keyPoints: [
          "LLMs generate text one token at a time by predicting what comes next.",
          "Tokens are pieces of words; models have a limited context window of tokens.",
          "Attention lets the model weigh which earlier words matter for the next one.",
          "Pre-training learns language; instruction tuning teaches helpful behaviour.",
          "LLMs can “hallucinate”, so important facts should be checked or grounded.",
        ],
        roadmap: [
          { step: "Tokens and embeddings", detail: "How text becomes numbers a model can process." },
          { step: "The transformer", detail: "Self-attention, multi-head attention and positional information." },
          { step: "Training stages", detail: "Pre-training, instruction tuning and learning from human feedback." },
          { step: "Use an LLM API", detail: "Call a model from Python, control temperature and handle responses." },
          { step: "Build something", detail: "A small chatbot or summariser, then move on to RAG and agents." },
        ],
        resources: [
          ch("karpathy", "Deep, from-scratch explanations of how GPT-style models work."),
          ch("3blue1brown", "Visual series on transformers and attention."),
          ch("ibm", "Short explainers on LLM concepts and terminology."),
        ],
        youtubeSearch: yt("large language models explained"),
      },
      {
        id: "prompt-engineering",
        title: "Prompt Engineering",
        level: "Beginner",
        duration: "1 week",
        summary: "Write instructions that get reliable, high-quality answers from AI models.",
        explanation: "Prompt engineering is the skill of writing clear instructions so an AI model gives you the output you actually want. Good prompts state the task, give the necessary context, and describe the format of the answer you expect. Showing a few examples of input and desired output (few-shot prompting) often improves results a lot. Asking the model to reason step by step can help on maths and logic problems. Like any engineering, it works best when you test prompts on several inputs and refine them, rather than trusting one lucky result.",
        keyPoints: [
          "Be specific: say who the audience is, what to do and what format to use.",
          "Give context and examples: the model only knows what you tell it.",
          "Break complex tasks into smaller steps or separate prompts.",
          "Ask for structured output such as JSON when code will read it.",
          "Test prompts on many inputs and keep the versions that work.",
        ],
        roadmap: [
          { step: "Prompt basics", detail: "Clear instructions, context, roles and output format." },
          { step: "Few-shot prompting", detail: "Guide the model with worked examples." },
          { step: "Reasoning prompts", detail: "Step-by-step reasoning, self-checking and breaking problems down." },
          { step: "Structured outputs", detail: "Get JSON and validate it in code." },
          { step: "Evaluate", detail: "Build a small test set and compare prompt versions objectively." },
        ],
        resources: [
          ch("deeplearningai", "Short courses on prompting for developers."),
          ch("ibm", "Explainers on prompting techniques and best practices."),
          ch("krishnaik", "Practical prompting demos inside real projects."),
        ],
        youtubeSearch: yt("prompt engineering tutorial"),
      },
      {
        id: "rag",
        title: "RAG (Retrieval-Augmented Generation)",
        level: "Intermediate",
        duration: "2 weeks",
        summary: "Give an AI model your own documents so it answers with real, up-to-date facts.",
        explanation: "Language models only know what was in their training data, and they can make things up when they don't know. Retrieval-Augmented Generation fixes this by first searching your own documents for relevant passages, then giving those passages to the model along with the question. The documents are split into chunks, turned into embeddings and stored in a vector database so similar text can be found quickly. When a user asks something, the closest chunks are retrieved and inserted into the prompt as context. The model then writes an answer grounded in that information, ideally citing its sources.",
        keyPoints: [
          "RAG = retrieve relevant text, then generate an answer using it.",
          "Documents are chunked and embedded so they can be searched by meaning.",
          "Chunk size and overlap have a big effect on answer quality.",
          "Retrieval quality matters more than the choice of model.",
          "Showing sources builds trust and makes answers checkable.",
        ],
        roadmap: [
          { step: "Embeddings", detail: "Understand how text becomes vectors that capture meaning." },
          { step: "Chunk and index", detail: "Split PDFs or web pages into chunks and store them in a vector database." },
          { step: "Retrieve and generate", detail: "Find the top-k chunks for a question and add them to the prompt." },
          { step: "Improve retrieval", detail: "Try hybrid keyword + vector search and re-ranking." },
          { step: "Evaluate", detail: "Measure answer accuracy and faithfulness to the sources." },
        ],
        resources: [
          ch("ibm", "Clear explainers on what RAG is and why it matters."),
          ch("deeplearningai", "Short courses on building RAG applications."),
          ch("krishnaik", "End-to-end RAG project walkthroughs in Python."),
        ],
        youtubeSearch: yt("retrieval augmented generation rag tutorial"),
      },
      {
        id: "vector-databases",
        title: "Vector Databases",
        level: "Intermediate",
        duration: "1 week",
        summary: "Databases that search by meaning instead of exact words.",
        explanation: "A vector database stores embeddings: lists of numbers that represent the meaning of text, images or audio. Items with similar meaning end up close together, so you can search for “things like this” rather than exact keyword matches. To find neighbours quickly among millions of vectors, these databases use approximate nearest-neighbour indexes such as HNSW. Similarity is usually measured with cosine similarity or dot product. Vector databases are a key part of RAG systems, recommendation engines and semantic search.",
        keyPoints: [
          "Embeddings place similar items close together in vector space.",
          "Cosine similarity measures how closely two vectors point in the same direction.",
          "Approximate nearest-neighbour (ANN) indexes trade a little accuracy for big speed.",
          "Metadata filters let you combine meaning search with normal conditions.",
          "Options range from libraries (FAISS) to databases (pgvector, Chroma, Pinecone, Weaviate).",
        ],
        roadmap: [
          { step: "Understand embeddings", detail: "Create embeddings for sentences and compare their similarity." },
          { step: "Similarity search by hand", detail: "Brute-force nearest neighbours with NumPy to see the idea." },
          { step: "Use a vector store", detail: "Store and query embeddings with Chroma, FAISS or pgvector." },
          { step: "Indexes and filters", detail: "Learn how HNSW works and add metadata filtering." },
          { step: "Build semantic search", detail: "Search your notes or a document collection by meaning." },
        ],
        resources: [
          ch("ibm", "Explainers on vector databases and embeddings."),
          ch("deeplearningai", "Short courses on vector search and retrieval."),
          ch("krishnaik", "Practical tutorials using popular vector stores."),
        ],
        youtubeSearch: yt("vector database explained"),
      },
      {
        id: "ai-agents",
        title: "AI Agents",
        level: "Advanced",
        duration: "3 weeks",
        summary: "AI systems that plan, use tools and take actions to reach a goal.",
        explanation: "An AI agent is a language model placed in a loop where it can decide what to do next, use tools, look at the results and keep going until a task is done. Tools can be anything a program can call: a web search, a calculator, a database query or an API. The model chooses which tool to call and with what inputs, your code runs it, and the result is fed back to the model. Good agents also need memory, clear instructions and limits so they don't loop forever or take unsafe actions. Agents are powerful but harder to make reliable, so testing and monitoring matter a lot.",
        keyPoints: [
          "Agent loop: think → choose a tool → observe the result → repeat.",
          "Tool calling lets models trigger real code and APIs.",
          "Memory can be short-term (the conversation) or long-term (a database).",
          "Set step limits, permissions and human approval for risky actions.",
          "Start with simple, well-defined tasks before building multi-agent systems.",
        ],
        roadmap: [
          { step: "Master LLM basics", detail: "Prompting, structured outputs and API calls." },
          { step: "Tool calling", detail: "Define a tool schema and let a model call one function." },
          { step: "Build an agent loop", detail: "Let the model call tools repeatedly until it reaches an answer." },
          { step: "Add memory and RAG", detail: "Give the agent access to documents and past conversations." },
          { step: "Make it reliable", detail: "Guardrails, evaluation, logging and handling failures." },
        ],
        resources: [
          ch("deeplearningai", "Short courses on agent design patterns and frameworks."),
          ch("ibm", "Explainers on what agents are and how they work."),
          ch("krishnaik", "Hands-on agent projects with popular frameworks."),
        ],
        youtubeSearch: yt("ai agents tutorial"),
      },
      {
        id: "fine-tuning",
        title: "Fine-tuning",
        level: "Advanced",
        duration: "2 weeks",
        summary: "Adapt a pre-trained model to your own task, style or domain.",
        explanation: "Fine-tuning means taking a model that has already been trained on lots of general data and training it a bit more on a smaller, specific dataset. This teaches it a particular style, format or domain, like answering in your company's tone or classifying medical notes. Full fine-tuning updates every weight and needs a lot of memory, so techniques like LoRA and QLoRA train only small add-on weights instead. The most important ingredient is a clean, high-quality dataset of example inputs and outputs. Before fine-tuning, it's worth checking whether better prompting or RAG already solves the problem more cheaply.",
        keyPoints: [
          "Fine-tuning changes how a model behaves; RAG changes what it knows.",
          "Data quality matters more than data quantity.",
          "LoRA/QLoRA fine-tune large models on a single GPU by training small adapters.",
          "Keep a separate evaluation set to check the model actually improved.",
          "Watch for overfitting and the model forgetting general skills.",
        ],
        roadmap: [
          { step: "Know when to fine-tune", detail: "Compare prompting, RAG and fine-tuning for your problem." },
          { step: "Prepare a dataset", detail: "Collect, clean and format a few hundred good examples." },
          { step: "Fine-tune a small model", detail: "Use an open-source library to fine-tune a small open model." },
          { step: "Use LoRA/QLoRA", detail: "Parameter-efficient fine-tuning on a free GPU notebook." },
          { step: "Evaluate and compare", detail: "Measure against the base model on held-out examples." },
        ],
        resources: [
          ch("deeplearningai", "Short courses on fine-tuning language models."),
          ch("krishnaik", "Step-by-step LoRA and QLoRA fine-tuning walkthroughs."),
          ch("karpathy", "Deep understanding of how models are trained."),
        ],
        youtubeSearch: yt("fine tuning llm tutorial"),
      },
      {
        id: "python-for-ai",
        title: "Python for AI",
        level: "Beginner",
        duration: "3 weeks",
        summary: "The Python, NumPy and pandas you actually need before touching machine learning.",
        explanation: "Python is the main language of AI because of its simple syntax and huge ecosystem of libraries. Before machine learning, you need comfortable Python basics: data types, functions, loops, list comprehensions and classes. NumPy adds fast arrays and vectorised maths, which every ML library is built on. pandas lets you load, clean and explore tables of data, and Matplotlib helps you plot it. Working in Jupyter or Google Colab notebooks lets you experiment step by step.",
        keyPoints: [
          "Learn core Python first: types, functions, loops, comprehensions, classes.",
          "NumPy arrays are fast because operations are vectorised.",
          "pandas DataFrames are the standard way to handle tabular data.",
          "Plot your data before modelling it.",
          "Use notebooks (Jupyter, Colab) for exploration.",
        ],
        roadmap: [
          { step: "Python fundamentals", detail: "Syntax, data structures, functions, files and modules." },
          { step: "NumPy", detail: "Arrays, broadcasting, indexing and vectorised maths." },
          { step: "pandas & plotting", detail: "Load a CSV, clean it, group it and chart it with Matplotlib." },
        ],
        resources: [
          ch("krishnaik", "Python for data science, from basics to projects."),
          ch("freecodecamp", "Full Python and data analysis courses."),
          ch("codewithharry", "Python course for beginners in Hindi."),
        ],
        links: [
          R.cs50py,
          link("Kaggle Learn: Python", "https://www.kaggle.com/learn/python", "Short hands-on Python course."),
          link("NumPy: the absolute basics for beginners", "https://numpy.org/doc/stable/user/absolute_beginners.html", "Official beginner guide."),
          link("pandas: Getting started", "https://pandas.pydata.org/docs/getting_started/index.html", "Official tutorials."),
          R.roadmapPython,
        ],
        youtubeSearch: yt("python for data science full course"),
      },
      {
        id: "math-for-ml",
        title: "Math for ML",
        level: "Intermediate",
        duration: "4 weeks",
        summary: "The linear algebra, calculus and probability behind every ML model, explained intuitively.",
        explanation: "You don't need a maths degree for machine learning, but a few areas come up everywhere. Linear algebra (vectors, matrices, dot products) describes data and model weights. Calculus, especially derivatives and the chain rule, explains how gradient descent trains models. Probability and statistics help you reason about uncertainty, distributions and how well a model really performs. Learn these visually and by coding them, rather than by memorising formulas.",
        keyPoints: [
          "Data and weights are vectors and matrices.",
          "Gradients point uphill; gradient descent walks downhill.",
          "The chain rule is the heart of backpropagation.",
          "Mean, variance and distributions describe data.",
          "Code the maths in NumPy to make it stick.",
        ],
        roadmap: [
          { step: "Linear algebra", detail: "Vectors, matrices, dot products, matrix multiplication, eigenvectors (intuition)." },
          { step: "Calculus", detail: "Derivatives, partial derivatives, gradients and the chain rule." },
          { step: "Probability & statistics", detail: "Distributions, Bayes' rule, expectation, variance." },
          { step: "Put it together", detail: "Implement gradient descent for linear regression in NumPy." },
        ],
        resources: [
          ch("3blue1brown", "Essence of Linear Algebra and Calculus: the best visual intuition."),
          ch("statquest", "Statistics concepts explained simply."),
          ch("krishnaik", "Math for ML in a practical order."),
        ],
        links: [
          link("Khan Academy: Linear algebra", "https://www.khanacademy.org/math/linear-algebra", "Free lessons and exercises."),
          link("Khan Academy: Statistics and probability", "https://www.khanacademy.org/math/statistics-probability", "Free lessons and exercises."),
          link("MIT OCW 18.06 Linear Algebra", "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", "Gilbert Strang's legendary course."),
          R.mlcc,
        ],
        youtubeSearch: yt("math for machine learning"),
      },
      {
        id: "deep-learning",
        title: "Deep Learning",
        level: "Intermediate",
        duration: "6 weeks",
        summary: "Train deep neural networks in PyTorch: CNNs, RNNs, regularisation and transfer learning.",
        explanation: "Deep learning uses neural networks with many layers to learn directly from raw data such as images, text and audio. In practice you'll use a framework like PyTorch to define models, load data in batches and run training loops on a GPU. Key architectures include convolutional networks for images and recurrent networks and transformers for sequences. Training well depends on good data, the right learning rate, and regularisation such as dropout and data augmentation. Transfer learning, starting from a pre-trained model, lets you get great results with little data.",
        keyPoints: [
          "A training loop: forward pass, loss, backward pass, optimiser step.",
          "Use GPUs (Colab or Kaggle offer free ones).",
          "CNNs for images, transformers for text and more.",
          "Regularise with dropout, weight decay and augmentation.",
          "Transfer learning saves time and data.",
        ],
        roadmap: [
          { step: "PyTorch basics", detail: "Tensors, autograd, nn.Module, DataLoader and a training loop." },
          { step: "CNNs", detail: "Convolutions and pooling; train an image classifier." },
          { step: "Sequences", detail: "RNNs/LSTMs, then attention and transformers." },
          { step: "Training craft", detail: "Learning-rate schedules, regularisation, mixed precision." },
          { step: "Transfer learning project", detail: "Fine-tune a pre-trained model on your own dataset." },
        ],
        resources: [
          ch("karpathy", "Neural networks from scratch, then real training at scale."),
          ch("deeplearningai", "Deep learning courses and talks."),
          ch("freecodecamp", "Full PyTorch courses."),
        ],
        links: [
          link("fast.ai: Practical Deep Learning for Coders", "https://course.fast.ai/", "Top-down, project-first, free."),
          link("PyTorch Tutorials", "https://pytorch.org/tutorials/", "Official tutorials from basics to advanced."),
          link("Kaggle Learn: Intro to Deep Learning", "https://www.kaggle.com/learn/intro-to-deep-learning", "Short hands-on course."),
          link("DeepLearning.AI", "https://www.deeplearning.ai/", "Courses by Andrew Ng's team."),
        ],
        youtubeSearch: yt("deep learning pytorch course"),
      },
      {
        id: "computer-vision",
        title: "Computer Vision",
        level: "Intermediate",
        duration: "4 weeks",
        summary: "Teach computers to see: image classification, object detection and segmentation.",
        explanation: "Computer vision is the field of getting computers to understand images and video. Images are grids of pixel values, and convolutional neural networks learn filters that detect edges, textures and eventually whole objects. The main tasks are classification (what is in the image), detection (where objects are, with bounding boxes) and segmentation (which pixels belong to which object). Modern systems also use vision transformers and models that connect images with text. Using pre-trained models and good data augmentation is the fastest route to strong results.",
        keyPoints: [
          "Images are tensors of pixels: height × width × channels.",
          "CNNs learn filters from simple edges to complex shapes.",
          "Tasks: classification, detection, segmentation.",
          "Augmentation (flips, crops, colour) improves generalisation.",
          "Start from pre-trained models like ResNet or YOLO.",
        ],
        roadmap: [
          { step: "Image basics", detail: "Pixels, channels, OpenCV loading, resizing and augmentation." },
          { step: "CNN classifiers", detail: "Train a CNN, then fine-tune a pre-trained ResNet." },
          { step: "Detection & segmentation", detail: "Use a YOLO-style detector and a segmentation model." },
          { step: "Project", detail: "Build an app that detects objects in your webcam feed." },
        ],
        resources: [
          ch("freecodecamp", "Computer vision and OpenCV courses."),
          ch("krishnaik", "Hands-on CV projects."),
          ch("deeplearningai", "Courses covering CNNs and vision."),
        ],
        links: [
          link("Stanford CS231n", "https://cs231n.stanford.edu/", "The classic course on CNNs for visual recognition."),
          link("Kaggle Learn: Computer Vision", "https://www.kaggle.com/learn/computer-vision", "Short hands-on course."),
          link("fast.ai: Practical Deep Learning", "https://course.fast.ai/", "Great vision lessons, free."),
        ],
        youtubeSearch: yt("computer vision course"),
      },
      {
        id: "nlp",
        title: "Natural Language Processing",
        level: "Intermediate",
        duration: "4 weeks",
        summary: "Make machines understand and generate text: from tokenisation to transformers.",
        explanation: "Natural language processing (NLP) is about getting computers to work with human language. Text is first split into tokens and turned into numbers, from simple bag-of-words counts to dense embeddings that capture meaning. Classic tasks include sentiment analysis, named-entity recognition, translation and summarisation. Today almost all strong NLP systems are built on transformers, often by fine-tuning a pre-trained model. The Hugging Face ecosystem makes it easy to load models and datasets in a few lines.",
        keyPoints: [
          "Tokenisation turns text into units a model can process.",
          "Embeddings place similar words and sentences close together.",
          "Common tasks: classification, NER, translation, summarisation.",
          "Transformers dominate modern NLP.",
          "Fine-tune pre-trained models instead of training from scratch.",
        ],
        roadmap: [
          { step: "Text basics", detail: "Tokenisation, stemming, TF-IDF and a simple classifier." },
          { step: "Embeddings", detail: "Word2Vec ideas, sentence embeddings and similarity search." },
          { step: "Transformers for NLP", detail: "Load a pre-trained model and fine-tune it for classification." },
          { step: "Project", detail: "Build a sentiment or summarisation app on your own data." },
        ],
        resources: [
          ch("krishnaik", "Complete NLP playlists with code."),
          ch("statquest", "Clear explanations of NLP models."),
          ch("deeplearningai", "NLP specialisation and short courses."),
        ],
        links: [
          link("Stanford CS224N: NLP with Deep Learning", "https://web.stanford.edu/class/cs224n/", "The definitive free NLP course."),
          R.hf,
          link("Kaggle Learn", "https://www.kaggle.com/learn", "Hands-on courses and NLP competitions."),
        ],
        youtubeSearch: yt("natural language processing course"),
      },
      {
        id: "transformers",
        title: "Transformers",
        level: "Advanced",
        duration: "3 weeks",
        summary: "The attention-based architecture behind modern language, vision and audio models.",
        explanation: "Transformers process a whole sequence at once instead of word by word. The key idea is self-attention: every token builds query, key and value vectors and attends to every other token with weights given by how well their queries and keys match. Multi-head attention lets the model look for several kinds of relationship at once, and positional encodings add word order. Stacks of attention and feed-forward layers, with residual connections and normalisation, make up encoder and decoder blocks. Large language models are decoder-only transformers trained to predict the next token.",
        keyPoints: [
          "Attention(Q, K, V) = softmax(QKᵀ / √d) · V.",
          "Multi-head attention learns several relationships in parallel.",
          "Positional encodings add word order.",
          "Encoder-only (BERT), decoder-only (GPT) and encoder-decoder (T5) variants.",
          "Residual connections and layer norm keep deep stacks trainable.",
        ],
        roadmap: [
          { step: "Prerequisites", detail: "Neural networks, embeddings and softmax." },
          { step: "Attention, visually", detail: "Work through an illustrated walkthrough of one attention head." },
          { step: "Build a mini GPT", detail: "Implement a character-level transformer in PyTorch." },
          { step: "Use pretrained models", detail: "Fine-tune a small open model with Hugging Face." },
        ],
        resources: [
          ch("3blue1brown", "Attention and transformers, visually explained."),
          ch("karpathy", "Let's build GPT: from scratch, in code."),
          ch("statquest", "Transformer networks explained step by step."),
        ],
        links: [
          link("The Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/", "The best visual guide to the architecture."),
          link("Attention Is All You Need (paper)", "https://arxiv.org/abs/1706.03762", "The original 2017 paper."),
          R.hf,
        ],
        youtubeSearch: yt("transformers attention explained"),
      },
      {
        id: "mlops",
        title: "MLOps",
        level: "Advanced",
        duration: "4 weeks",
        summary: "Ship models to production and keep them working: tracking, serving, monitoring.",
        explanation: "MLOps applies software engineering practices to machine learning so models can be deployed and maintained reliably. It covers versioning data and models, tracking experiments, packaging models behind an API, and automating training and deployment pipelines. Once a model is live, you monitor its predictions for problems like data drift, where real-world inputs change over time. Tools like Docker, MLflow and cloud services help, but the core ideas are reproducibility and automation. Even a small project benefits from a clean, repeatable path from notebook to API.",
        keyPoints: [
          "Version code, data and models.",
          "Track experiments so results are reproducible.",
          "Serve models behind an API in a container.",
          "Automate training and deployment with CI/CD.",
          "Monitor for data drift and performance decay.",
        ],
        roadmap: [
          { step: "Reproducible projects", detail: "Project structure, environments, Git and experiment tracking." },
          { step: "Serving", detail: "Wrap a model in a FastAPI service and containerise it with Docker." },
          { step: "Pipelines & CI/CD", detail: "Automate training, testing and deployment." },
          { step: "Monitoring", detail: "Log predictions, detect drift and set up retraining." },
        ],
        resources: [
          ch("krishnaik", "End-to-end MLOps projects."),
          ch("freecodecamp", "MLOps and deployment courses."),
          ch("ibm", "Explainers on MLOps concepts."),
        ],
        links: [
          R.roadmapMLOps,
          link("Made With ML", "https://madewithml.com/", "Free, production-focused ML course."),
          link("Docker docs: Get started", "https://docs.docker.com/get-started/", "Containers from scratch."),
        ],
        youtubeSearch: yt("mlops tutorial"),
      },
      {
        id: "build-ai-agent",
        title: "Build an AI Agent, Step by Step",
        level: "Advanced",
        duration: "2 weeks",
        summary: "A hands-on walkthrough: from a single LLM call to an agent that plans, uses tools and stops safely.",
        explanation: "This walkthrough builds a small research agent in plain Python so you understand every moving part before using a framework. You start with a single model call, add tools the model can choose from, then put it all in a loop that runs until the task is done. Along the way you add memory, step limits and error handling, which are what make agents reliable. The code uses a placeholder function, call_llm, which you connect to the LLM provider of your choice. Read each step, run it, and change it before moving on.",
        keyPoints: [
          "An agent is an LLM in a loop with tools.",
          "Tools are plain functions with clear descriptions.",
          "The model picks a tool; your code runs it.",
          "Always cap the number of steps.",
          "Log every step so you can debug and evaluate.",
        ],
        walkthrough: [
          {
            title: "Wrap your model in one function",
            detail: "Keep provider-specific code in one place. Everything else in the agent just calls call_llm with a list of messages and gets text back.",
            code: `def call_llm(messages: list[dict]) -> str:
    """Send chat messages to your LLM provider and return the reply text.
    messages look like: [{"role": "user", "content": "Hi"}]
    Implement this with the official SDK of the provider you use."""
    raise NotImplementedError`,
          },
          {
            title: "Define tools as plain functions",
            detail: "Each tool takes a string and returns a string. Give each one a short, precise description: the model chooses tools based only on these.",
            code: `import datetime

def calculator(expr: str) -> str:
    allowed = set("0123456789+-*/(). ")
    if not set(expr) <= allowed:
        return "Error: only numbers and + - * / ( ) are allowed"
    return str(eval(expr))  # safe enough for this whitelist

def today(_: str) -> str:
    return datetime.date.today().isoformat()

TOOLS = {
    "calculator": (calculator, "Evaluate a maths expression, e.g. '12*(3+4)'"),
    "today": (today, "Get today's date. Input is ignored."),
}`,
          },
          {
            title: "Tell the model how to act",
            detail: "Ask the model to answer in a strict JSON format: either call a tool or give the final answer. Clear rules here prevent most agent bugs.",
            code: `import json

def system_prompt() -> str:
    tool_list = "\\n".join(f"- {name}: {desc}" for name, (_, desc) in TOOLS.items())
    return f"""You are a helpful agent. You can use these tools:
{tool_list}

Reply with ONLY one JSON object, either:
{{"tool": "<tool name>", "input": "<text>"}}
or, when you are done:
{{"answer": "<final answer>"}}"""`,
          },
          {
            title: "Run the agent loop",
            detail: "Call the model, run the chosen tool, feed the result back as an observation, and repeat. The step limit guarantees the loop always ends.",
            code: `def run_agent(task: str, max_steps: int = 6) -> str:
    messages = [{"role": "system", "content": system_prompt()},
                {"role": "user", "content": task}]
    for step in range(max_steps):
        reply = call_llm(messages)
        messages.append({"role": "assistant", "content": reply})
        try:
            action = json.loads(reply)
        except json.JSONDecodeError:
            messages.append({"role": "user", "content": "Invalid JSON. Reply with one JSON object."})
            continue
        if "answer" in action:
            return action["answer"]
        fn, _ = TOOLS.get(action.get("tool"), (None, None))
        result = fn(action.get("input", "")) if fn else f"Unknown tool {action.get('tool')}"
        print(f"step {step + 1}: {action} -> {result}")
        messages.append({"role": "user", "content": f"Observation: {result}"})
    return "Stopped: step limit reached."`,
          },
          {
            title: "Test it and add guardrails",
            detail: "Try tasks that need several tools. Then add what real agents need: timeouts, tool input validation, human approval for risky actions, and a log you can review.",
            code: `print(run_agent("What is today's date, and what is 365 * 24?"))`,
          },
          {
            title: "Next steps",
            detail: "Add a search or database tool, give the agent memory between runs, write a small test set of tasks to evaluate it, and only then compare with an agent framework.",
          },
        ],
        roadmap: [
          { step: "Model wrapper & tools", detail: "Steps 1–2: connect call_llm and write two tools." },
          { step: "Prompt & loop", detail: "Steps 3–4: get the loop working end to end." },
          { step: "Guardrails & evaluation", detail: "Steps 5–6: limits, logging, tests, then extend." },
        ],
        resources: [
          ch("deeplearningai", "Short courses on agent design patterns."),
          ch("ibm", "Explainers on what agents are and how they work."),
          ch("krishnaik", "Hands-on agent projects."),
        ],
        links: [
          R.hf,
          link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "Free short courses on agents and tool use."),
          R.roadmapAI,
        ],
        youtubeSearch: yt("build ai agent from scratch python"),
      },
      {
        id: "rag-project",
        title: "RAG Project Walkthrough",
        level: "Intermediate",
        duration: "2 weeks",
        summary: "Build a 'chat with your notes' app: chunk, embed, retrieve, generate and evaluate.",
        explanation: "This project turns your own documents into a question-answering assistant using retrieval-augmented generation. You split documents into chunks, turn each chunk into an embedding, and search for the chunks closest to a question. Those chunks are placed into the prompt so the model answers from your data, with sources. Finally you measure quality with a small set of test questions, which is how you know whether changes actually help. The embedding step uses the open-source sentence-transformers library, and generation uses the same call_llm placeholder as the agent walkthrough.",
        keyPoints: [
          "Chunking quality strongly affects answer quality.",
          "Normalised embeddings make dot product = cosine similarity.",
          "Retrieve top-k chunks and cite them.",
          "Tell the model to say 'I don't know' when context is missing.",
          "Evaluate with real questions before and after each change.",
        ],
        walkthrough: [
          {
            title: "Load and chunk your documents",
            detail: "Split text into overlapping chunks so ideas aren't cut in half. Around 500 characters with 100 overlap is a good start.",
            code: `from pathlib import Path

def chunk(text: str, size: int = 500, overlap: int = 100) -> list[str]:
    out, start = [], 0
    while start < len(text):
        out.append(text[start:start + size])
        start += size - overlap
    return out

docs = {p.name: p.read_text() for p in Path("notes").glob("*.txt")}
chunks = [(name, c) for name, text in docs.items() for c in chunk(text)]
print(len(chunks), "chunks")`,
          },
          {
            title: "Embed every chunk",
            detail: "Use a small open-source embedding model. Normalising the vectors lets you compare them with a simple dot product.",
            code: `from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")
texts = [c for _, c in chunks]
vectors = model.encode(texts, normalize_embeddings=True)  # shape: (n_chunks, 384)`,
          },
          {
            title: "Retrieve the best chunks",
            detail: "Embed the question the same way and take the top-k most similar chunks. For large collections, swap this for a vector database.",
            code: `def retrieve(question: str, k: int = 4):
    q = model.encode([question], normalize_embeddings=True)[0]
    scores = vectors @ q
    best = np.argsort(-scores)[:k]
    return [(chunks[i][0], chunks[i][1], float(scores[i])) for i in best]`,
          },
          {
            title: "Generate a grounded answer",
            detail: "Put the retrieved chunks in the prompt, ask for citations, and allow the model to say it doesn't know.",
            code: `def answer(question: str) -> str:
    hits = retrieve(question)
    context = "\\n\\n".join(f"[{i + 1}] ({name}) {text}" for i, (name, text, _) in enumerate(hits))
    prompt = f"""Answer using ONLY the context below. Cite sources like [1].
If the answer is not in the context, say "I don't know".

Context:
{context}

Question: {question}"""
    return call_llm([{"role": "user", "content": prompt}])`,
          },
          {
            title: "Evaluate it",
            detail: "Write 10–20 real questions with the source file that should answer each. Check retrieval hit rate first; fix chunking before blaming the model.",
            code: `tests = [("What is paging?", "os-notes.txt"), ("Define 3NF", "dbms-notes.txt")]
hits = sum(any(name == src for name, _, _ in retrieve(q)) for q, src in tests)
print(f"retrieval hit rate: {hits}/{len(tests)}")`,
          },
          {
            title: "Ship a simple UI",
            detail: "Wrap answer() in a small web app (Streamlit, Gradio or FastAPI + a page), show the cited sources, and you have a portfolio-ready project.",
          },
        ],
        roadmap: [
          { step: "Chunk & embed", detail: "Steps 1–2 on your own notes." },
          { step: "Retrieve & generate", detail: "Steps 3–4: get grounded, cited answers." },
          { step: "Evaluate & ship", detail: "Steps 5–6: measure, improve and add a UI." },
        ],
        resources: [
          ch("ibm", "What RAG is and why it matters."),
          ch("deeplearningai", "Short courses on building RAG apps."),
          ch("krishnaik", "End-to-end RAG project videos."),
        ],
        links: [
          link("sentence-transformers (GitHub)", "https://github.com/UKPLab/sentence-transformers", "The open-source embedding library used here."),
          R.hf,
          link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "Free short courses on RAG."),
        ],
        youtubeSearch: yt("rag project tutorial python"),
      },
    ],
  };

  finish(category, {
    // learning order (new topics slot in between the original ones)
    order: [
      "what-is-ai-ml", "python-for-ai", "math-for-ml", "ml-algorithms", "neural-networks", "deep-learning",
      "computer-vision", "nlp", "transformers", "llms", "prompt-engineering", "rag", "vector-databases",
      "rag-project", "ai-agents", "build-ai-agent", "fine-tuning", "mlops",
    ],
    // best free resources for the original topics
    links: {
      "what-is-ai-ml": [R.mlcc, R.cs50ai, R.roadmapAI],
      "ml-algorithms": [R.mlcc, link("Kaggle Learn: Intro to Machine Learning", "https://www.kaggle.com/learn/intro-to-machine-learning", "Hands-on with real data."), link("scikit-learn User Guide", "https://scikit-learn.org/stable/user_guide.html", "Every classic algorithm, documented.")],
      "neural-networks": [link("PyTorch Tutorials", "https://pytorch.org/tutorials/", "Official tutorials."), link("fast.ai: Practical Deep Learning", "https://course.fast.ai/", "Free, project-first."), R.mlcc],
      llms: [R.hf, link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "Free short LLM courses."), R.roadmapAI],
      "prompt-engineering": [R.roadmapPrompt, link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "Prompting for developers.")],
      rag: [R.hf, link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "RAG short courses."), R.roadmapAI],
      "vector-databases": [link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "Vector search courses."), R.roadmapAI],
      "ai-agents": [R.hf, link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "Agent courses."), R.roadmapAI],
      "fine-tuning": [R.hf, link("DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/", "Fine-tuning courses.")],
    },
  });
})();
