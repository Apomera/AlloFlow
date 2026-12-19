# COS 160: Structured Problem Solving (Java) - Lecture 5: Java Graphics, DrawingPanel, Coordinates, and Outlined Shapes

## 1. Lecture Overview & Key Mathematical / Symbolic Expressions

| Topic Area | Summary |
| --- | --- |
| Graphics API | java.awt.Graphics, Color, and DrawingPanel canvas initialization |
| Coordinate System | Top-left origin (0, 0) with x increasing right and y increasing downward |
| Drawing Primitives | drawRect, fillRect, drawOval, fillOval, drawLine, and layered outlined shapes |

### Key Expressions (Rendered with Local Temml + SRE ClearSpeak MathML)

- **Top-left canvas origin:** open paren x comma y close paren equals open paren 0 comma 0 close paren
- **Rectangle bounding box:** open paren x comma y comma w comma h close paren

## 2. Complete Slide-by-Slide Content (Slides 1 to 30)

### Slide 1: Graphics

Graphics

### Slide 2: Graphics Class in Java

```
Graphics Class in Java
```

- Graphics class is used to draw different visualized

components on the screen

- Java AWT (Abstract Window Toolkit) is an API to develop

Graphical User Interface (GUI) or windows-based

applications in Java

- java.awt package provides classes for AWT API such as

TextField, Label, TextArea, RadioButton, CheckBox, Choice,

List etc.

### Slide 3: DrawingPanel

```
DrawingPanel
```

- We will use a class “DrawingPanel”
- Developed by Marty Stepp, Stanford University and Stuart

Reges, University of Washington

- DrawingPanel is a simplified Java drawing window class to

accompany

### Slide 4: Graphics

Graphics

Using an API (Applications Programming Interface)

- The DrawingPanel file (class): functions for graphics
- Must include the DrawingPanel in your Project
- API :

[USM Computer Science course resource](http://www.cs.usm.maine.edu/~boothe/cos160/Using)

JavaGraphics.pdf

- And/Or : Look at examples
- Or, could look at the Drawing Panel file !

### Slide 5: Example

Example

```
import java.awt.*;
public class GraphicsIntro {
public static void main(String[] args) {
DrawingPanel panel = new DrawingPanel(350, 150);
Graphics g = panel.getGraphics();
g.drawLine(50, 50, 100, 100);
g.drawRect(150, 50, 50, 50);
g.drawOval(250, 50, 50, 50);
}
}  Note: An oval with equal height and width is a circle.
```

Also, the point 250, 50 is the

upper left corner of a square of

size 50 by 50 that contains the

circle. 50

(250,50)

(50,50)

(100,100)

(150,50)

### Slide 6: Visual Slide

***Figure (Slide 6).** Visual slide content from the original lecture deck.*

### Slide 7: 1) Change the black truck

1) Change the black truck

to yellow truck

2) Make the wheels

empty circles

3) Change the blues color

of front windshield to

green using ‘rgb’

### Slide 8: Visual Slide

***Figure (Slide 8).** Visual slide content from the original lecture deck.*

### Slide 9: Outlined shapes

Outlined shapes

- To draw a colored shape with an outline, first draw it filled,

then draw it unfilled in the outline color.

```
import java.awt.*;  // so I can use Graphics
public class OutlineExample {
public static void main(String[] args) {
DrawingPanel panel = new DrawingPanel(150, 70);
Graphics g = panel.getGraphics();
// inner red fill
g.setColor(Color.RED);
g.fillRect(20, 10, 100, 50);
// black outline
g.setColor(Color.BLACK);
g.drawRect(20, 10, 100, 50);
}
}
```

### Slide 10: Outlined shapes

Outlined shapes

- To draw a colored shape with an outline, first draw it filled,

then draw it unfilled in the outline color.

```
import java.awt.*;  // so I can use Graphics
public class OutlineExample {
public static void main(String[] args) {
DrawingPanel panel = new DrawingPanel(150, 70);
Graphics g = panel.getGraphics();
// inner red fill
g.setColor(Color.RED);
g.fillRect(20, 10, 100, 50);
// black outline
g.setColor(Color.BLACK);
g.drawRect(20, 10, 100, 50);
}
}
```

Change the first shape

to the second

### Slide 11: Outlined shapes

Outlined shapes

### Slide 12: import java.awt.*;

```
import java.awt.*;
public class DrawPolygon {
public static void main(String[] args) {
DrawingPanel p = new DrawingPanel(100, 100);
Graphics g = p.getGraphics();
g.setColor(Color.GREEN);
Polygon poly = new Polygon();
poly.addPoint(10, 90);
poly.addPoint(50, 10);
poly.addPoint(90, 90);
g.fillPolygon(poly);
}
}
```

### Slide 13: import java.awt.*;

```
import java.awt.*;
public class DrawPolygon4 {
public static void main(String[] args) {
DrawingPanel p = new DrawingPanel(100, 100);
Graphics g = p.getGraphics();
g.setColor(Color.GREEN);
Polygon poly = new Polygon();
poly.addPoint(50, 10);
poly.addPoint(10, 50);
poly.addPoint(50, 90);
poly.addPoint(90, 50);
g.fillPolygon(poly);
}
}
```

50,10

50,90

90,50

10, 50

Add points in a different

order, get a different

polygon.

### Slide 14: import java.awt.*;

```
import java.awt.*;
public class DrawPolygon5 {
public static void main(String[] args) {
DrawingPanel p = new DrawingPanel(100, 100);
Graphics g = p.getGraphics();
g.setColor(Color.GREEN);
Polygon poly = new Polygon();
poly.addPoint(50, 10);
poly.addPoint(50, 90);
poly.addPoint(90, 50);
poly.addPoint(10, 50);
g.fillPolygon(poly);
}
}
```

50,10

10, 50

90,50

50,90

Add points in a different

order, get a different

polygon.

### Slide 15: 10,10

10,10

10, 50

50,10

50,50

blueviolet

### Slide 16: 10,10

10,10

10, 50

50,10

50,50

blueviolet

### Slide 17: Drawing text:

Drawing text:

drawString(string, x, y); // (x,y) is left side baseline

```
g.setFont(new Font("SansSerif", Font.PLAIN, 18));
g.drawString("These promises are fair, the parties sure,", 20, 130);
g.drawString("And our induction full of prosperous hope.", 20, 150);
```

### Slide 18: You can select fonts by name, style, and size.

You can select fonts by name, style, and size.

Font names:

"SanSerif" like Arial

"Serif" like Times New Roman

"Monospaced" like Courier New

Font styles:

Font.BOLD

Font.ITALIC

Font.BOLD + Font.ITALIC

Font.PLAIN

Font size:

Default is 12 point

(72 points / inch)

Example:

```
g.setFont( new Font("Serif", Font.BOLD, 72) );
```

### Slide 19: import java.awt.*;

```
import java.awt.*;
public class Fonts {
public static void main(String[] args) {
DrawingPanel panel = new DrawingPanel(500, 200);  //  Set up the drawing panel.
Graphics g = panel.getGraphics();      // Get a graphics object for the panel.
g.setFont(new Font("SansSerif", Font.PLAIN, 15));
g.drawString("The web of our life is of a mingled yarn, good and ill together.", 10, 50);
g.setFont(new Font("Serif", Font.BOLD, 25));
g.drawString("O excellent! I love long life better than figs.", 10, 100);
g.setFont(new Font("Monospaced", Font.ITALIC, 15));
g.drawString("We are such stuff as dreams are made on", 10,150);
g.drawString("and our little life is rounded with a sleep.", 15, 170);
}
}
```

### Slide 20: DrawingPanel methods

```
DrawingPanel methods
• panel.sleep(ms);
```

Pauses the drawing for the given number of milliseconds, ms, and integer.

- panel.save(filename);

Saves the image on the panel to the given file (String).

Note: The filename is a string. If you just use, say, panel.save(“myFile.png”), the png

file will be saved into your workspace. You can give it a full path, but must either

use forward slashes (/), which Java accepts, or double backslashes (\\).

e.g.

panel.save("C:\\DOC\\CW_Homepage\\COS160\\160fall2010\\Program

10\\myFile.png");

panel.save("C:/DOC/CW_Homepage/COS160/160fall2010/Program 10/myFile.png");

Note: To use save() you must add import java.io.*; and change the definition of

main() to

```
public static void main(String[] args) throws IOException{
• panel.clear()
```

Clears all graphics off the panel.

### Slide 21: Class Activity -

Class Activity -

draw this figure:

Use these Graphics methods:

drawLine(x1, y1, x2, y2)

drawRect(x, y, width, height)

drawOval(x, y, width, height)

fillRect(x, y, width, height)

fillOval(x, y, width, height)

setColor(Color)

What would you draw first?

Second? Third? Fourth?

Post answer in Slack when finished

### Slide 22: Visual Slide

***Figure (Slide 22).** Visual slide content from the original lecture deck.*

### Slide 23: Class Activity

Class Activity

Construct this image

Use variables to control position

Post code in slack when finished !

Algorithm :

x = 10, y= 30

draw van, but with variables & expressions for first two parameters

x = 150, y= 30

draw van, but with variables & expressions for first two parameters

What is an iterative approach for solving this problem ?

### Slide 24: Visual Slide

***Figure (Slide 24).** Visual slide content from the original lecture deck.*

### Slide 25: Extra Challenge :

Extra Challenge :

Animation with sleep

- DrawingPanel's sleep method pauses your program for

a given number of milliseconds.

- You can use sleep to create simple animations.

```
import java.awt.*;
public class BookSleep {
public static void main(String[] args) {
DrawingPanel panel = new DrawingPanel(250, 200);
Graphics g = panel.getGraphics();
g.setColor(Color.BLUE);
for (int i = 1; i <= 30; i++) {
g.fillOval(5 * i, 5 * i, 30, 30);
panel.sleep(500);
panel.clear();
}      }  }
```

- Try adding sleep commands to loops in past exercises in this chapter

and watch the panel draw itself piece by piece.

### Slide 26: Class Activity

Class Activity

- Modify the inside of the loop to animate

something different ! Up to you

- Post in slack

### Slide 27: Random Class

Random Class

### Slide 28: Random

Random

We have visited Random number generator in Math

Class

Java has a Random class to create random numbers

First import the library: import java.util.Random;

Similar to Scanner we need to generate an object of

this class

Random rand = new Random();

Then we can use the methods of our object

Many applications will find the method Math.random() simpler to use

### Slide 29: Random (Examples)

Random (Examples)

To get random integer between [0, 10]:

rand.nextInt(11);

Generate a random number from 1 to 20

rand.nextInt(20)+1;

Generate a random number between [min,

max]

rand.nextInt(max-min+1) + min

For other types use nextType

### Slide 30: Role of Seed

Role of Seed

Pseudorandom number generator:

[Course reference link](https://en.wikipedia.org/wiki/Pseudorandom_number_generat)

or

Seed is the starting value of this algorithm

Usually system clock in milliseconds are used

Sometime, we need to generate a same set of random

numbers

For this we set the seed

Random rand = new Random(seed); Or rand.setSeed(seed)

Random rand = new Random(123); Or rand.setSeed(123)
