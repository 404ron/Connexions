import { useState } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, X, Wand2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateGame } from "@/hooks/use-games";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const PRESET_COLORS = ["#fde047", "#bef264", "#93c5fd", "#c084fc", "#fca5a5", "#fdba74", "#d8b4fe", "#5eead4"];

const wordSchema = z.object({
  value: z.string().min(1, "Word required")
});

const categoryFormSchema = z.object({
  title: z.string().min(1, "Category title required"),
  color: z.string(),
  words: z.array(wordSchema).min(2, "At least 2 words required")
});

const formSchema = z.object({
  title: z.string().min(1, "Game title is required"),
  author: z.string().optional(),
  categories: z.array(categoryFormSchema).min(1, "At least 1 category required")
});

type FormValues = z.infer<typeof formSchema>;

export default function BuildGame() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { mutate: createGame, isPending } = useCreateGame();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      author: "",
      categories: [
        { title: "", color: PRESET_COLORS[0], words: [{ value: "" }, { value: "" }, { value: "" }, { value: "" }] },
        { title: "", color: PRESET_COLORS[1], words: [{ value: "" }, { value: "" }, { value: "" }, { value: "" }] },
        { title: "", color: PRESET_COLORS[2], words: [{ value: "" }, { value: "" }, { value: "" }, { value: "" }] },
        { title: "", color: PRESET_COLORS[3], words: [{ value: "" }, { value: "" }, { value: "" }, { value: "" }] },
      ]
    }
  });

  const { fields: categoryFields, append: appendCat, remove: removeCat } = useFieldArray({
    control: form.control,
    name: "categories"
  });

  const onSubmit = (values: FormValues) => {
    const payload = {
      title: values.title.trim(),
      data: {
        author: values.author?.trim(),
        categories: values.categories.map(c => ({
          title: c.title.trim(),
          color: c.color,
          words: c.words.map(w => w.value.trim().toUpperCase()).filter(Boolean)
        }))
      }
    };

    createGame(payload, {
      onSuccess: (data) => {
        toast({ title: "Game created perfectly!" });
        setLocation(`/play/${data.id}`);
      }
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-black text-slate-900 mb-2">Build Game</h1>
        <p className="text-slate-600 text-lg">Define categories and the words that belong to them.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-border shadow-sm space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-bold">Game Title</FormLabel>
                  <FormControl>
                    <Input placeholder="E.g. Sunday Morning Puzzle" className="text-lg py-6" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="author"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-bold">Author (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="E.g. 404ron" className="text-base py-5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-6">
            <AnimatePresence>
              {categoryFields.map((field, index) => (
                <CategoryBlock 
                  key={field.id} 
                  index={index} 
                  control={form.control} 
                  remove={() => removeCat(index)} 
                  register={form.register}
                  errors={form.formState.errors}
                />
              ))}
            </AnimatePresence>
          </div>

          <Button 
            type="button" 
            variant="outline" 
            size="lg"
            className="w-full py-8 border-dashed border-2 rounded-2xl text-slate-500 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-all"
            onClick={() => appendCat({ 
              title: "", 
              color: PRESET_COLORS[categoryFields.length % PRESET_COLORS.length], 
              words: [{ value: "" }, { value: "" }, { value: "" }, { value: "" }] 
            })}
          >
            <Plus className="w-5 h-5 mr-2" /> Add Another Category
          </Button>

          <div className="flex justify-end pt-4 border-t border-border">
            <Button 
              type="submit" 
              size="lg" 
              disabled={isPending}
              className="rounded-full px-10 h-14 text-base shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              {isPending ? "Creating..." : (
                <>Create & Play <ArrowRight className="w-5 h-5 ml-2" /></>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </motion.div>
  );
}

function CategoryBlock({ control, index, remove, register, errors }: any) {
  const { fields: wordFields, append: appendWord, remove: removeWord } = useFieldArray({
    control,
    name: `categories.${index}.words`
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white p-6 md:p-8 rounded-3xl border border-border shadow-sm relative group overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: control._formValues.categories[index]?.color || '#000' }} />
      
      <div className="flex justify-between items-start mb-6">
        <FormField
          control={control}
          name={`categories.${index}.title`}
          render={({ field }) => (
            <FormItem className="flex-1 mr-6">
              <FormLabel className="font-bold">Category Title</FormLabel>
              <FormControl>
                <Input placeholder="E.g. TYPES OF FRUIT" className="font-display font-bold uppercase" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button 
          type="button" 
          variant="ghost" 
          size="icon" 
          onClick={remove} 
          className="text-slate-400 hover:text-destructive hover:bg-destructive/10 -mt-1"
        >
          <Trash2 className="w-5 h-5" />
        </Button>
      </div>

      <FormField
        control={control}
        name={`categories.${index}.color`}
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel className="font-bold">Difficulty Color</FormLabel>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  className={cn(
                    "w-10 h-10 rounded-full border-2 transition-all duration-200", 
                    field.value === color ? "border-slate-900 scale-110 shadow-md" : "border-transparent hover:scale-110"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => field.onChange(color)}
                />
              ))}
              <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-dashed border-slate-300 hover:border-slate-400 transition-colors">
                <input 
                  type="color" 
                  {...field} 
                  className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" 
                />
              </div>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      <div>
        <FormLabel className="font-bold mb-3 block">Words</FormLabel>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <AnimatePresence>
            {wordFields.map((wordField, wIdx) => (
              <motion.div 
                key={wordField.id} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative group/word"
              >
                <Input 
                  {...register(`categories.${index}.words.${wIdx}.value`)} 
                  placeholder={`Word ${wIdx + 1}`} 
                  className="uppercase font-medium bg-slate-50 border-slate-200 focus-visible:bg-white" 
                />
                {wordFields.length > 2 && (
                  <button 
                    type="button" 
                    onClick={() => removeWord(wIdx)} 
                    className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-sm border border-slate-200 opacity-0 group-hover/word:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive z-10"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        
        {errors?.categories?.[index]?.words?.root && (
          <p className="text-sm font-medium text-destructive mt-3">{errors.categories[index].words.root.message}</p>
        )}
        
        <Button 
          type="button" 
          variant="secondary" 
          size="sm" 
          className="mt-4 rounded-full font-bold text-xs px-4" 
          onClick={() => appendWord({ value: "" })}
        >
          <Plus className="w-4 h-4 mr-1" /> Add Word
        </Button>
      </div>
    </motion.div>
  );
}
