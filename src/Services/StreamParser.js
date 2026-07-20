/**
 * Incremental XML-like stream parser.
 *
 * Supports:
 * <message phase="planning">content</message>
 * <file path="src/App.jsx">content</file>
 * <tool name="read_files">content</tool>
 *
 * Emits:
 * *_start
 * *_chunk
 * *_end
 */

const TAGS = {
  message: {
    end: "</message>",
  },
  file: {
    end: "</file>",
  },
  tool: {
    end: "</tool>",
  },
};

export default class StreamParser {
  constructor() {
    this.buffer = "";

    this.state = "SEARCHING";

    this.currentTag = null;
    this.attributes = {};

    this.contentBuffer = "";
  }


  feed(chunk) {
    const events = [];

    this.buffer += chunk;


    while (this.buffer.length > 0) {

      if (this.state === "SEARCHING") {

        const start = this.buffer.indexOf("<");

        // No tag found at all - emit all buffer as plain text
        if (start === -1) {
          if (this.buffer.length > 0) {
            events.push({
              type: "text_chunk",
              content: this.buffer
            });
          }
          this.buffer = "";
          break;
        }


        // There's plain text before the tag - emit it
        if (start > 0) {
          const plainText = this.buffer.slice(0, start);
          events.push({
            type: "text_chunk",
            content: plainText
          });
          this.buffer = this.buffer.slice(start);
          continue;
        }


        const end = this.buffer.indexOf(">");


        // incomplete opening tag
        if (end === -1) {
          break;
        }


        const tagText = this.buffer.slice(1, end);

        const parsed = this.parseOpeningTag(tagText);


        if (!parsed) {
          // Unknown tag - skip it as plain text
          this.buffer = this.buffer.slice(end + 1);
          continue;
        }


        this.currentTag = parsed.name;
        this.attributes = parsed.attrs;

        this.buffer = this.buffer.slice(end + 1);


        events.push(
          this.createStartEvent()
        );


        this.state = "READING";

      }


      else if (this.state === "READING") {


        const closingTag =
          TAGS[this.currentTag].end;


        const closeIndex =
          this.buffer.indexOf(closingTag);



        // closing tag not received yet
        if (closeIndex === -1) {


          /*
            We may have part of a closing tag:

            example:

            </mess

            Keep that part.
          */

          const possible =
            this.findPossibleClosingStart(closingTag);


          let text;


          if (possible !== -1) {

            text =
              this.buffer.slice(0, possible);

            this.buffer =
              this.buffer.slice(possible);

          } 
          else {

            text = this.buffer;
            this.buffer = "";

          }



          if (text.length > 0) {

            events.push({
              type: `${this.currentTag}_chunk`,
              content: text
            });

          }


          break;
        }



        // content before closing tag
        const text =
          this.buffer.slice(0, closeIndex);



        if (text.length > 0) {

          events.push({
            type: `${this.currentTag}_chunk`,
            content: text
          });

        }



        this.buffer =
          this.buffer.slice(
            closeIndex + closingTag.length
          );



        events.push(
          {
            type:`${this.currentTag}_end`
          }
        );



        this.resetCurrent();

        this.state="SEARCHING";

      }

    }


    return events;
  }



  createStartEvent(){

    if(this.currentTag==="message"){

      return {
        type:"message_start",
        phase:this.attributes.phase || ""
      };

    }


    if(this.currentTag==="file"){

      return {
        type:"file_start",
        path:this.attributes.path || ""
      };

    }


    if(this.currentTag==="tool"){

      return {
        type:"tool_start",
        name:this.attributes.name || "tool",
        args:this.attributes.args || ""
      };

    }

  }



  parseOpeningTag(text){

    const parts =
      text.trim().split(/\s+/);


    const name = parts[0];


    if(!TAGS[name]){
      return null;
    }


    const attrs={};


    const regex =
      /(\w+)\s*=\s*"([^"]*)"/g;


    let match;


    while(
      (match = regex.exec(text))
    ){

      attrs[match[1]]=match[2];

    }


    return {
      name,
      attrs
    };

  }




  findPossibleClosingStart(closeTag){

    for(
      let i=this.buffer.length-1;
      i>=0;
      i--
    ){

      if(
        this.buffer[i]==="<"
      ){

        const part =
          this.buffer.slice(i);


        if(
          closeTag.startsWith(part)
        ){
          return i;
        }

      }

    }


    return -1;
  }




  resetCurrent(){

    this.currentTag=null;
    this.attributes={};

  }




  flush(){

    return [];
  }


  reset(){

    this.buffer="";
    this.state="SEARCHING";
    this.resetCurrent();

  }

}