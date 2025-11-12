import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

export async function GET() {
  try {
    console.log('Initializing Supabase client...');
    const supabase = createClient();
    
    console.log('Attempting to fetch elections...');
    
    const { data: elections, error, status, statusText } = await supabase
      .from('elections')
      .select('*')
      .order('created_at', { ascending: false });

    console.log('Supabase response:', { elections, error, status, statusText });

    if (error) {
      console.error('Error fetching elections:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      
      return NextResponse.json(
        { 
          error: 'Failed to fetch elections',
          message: error.message,
          details: error.details,
          code: error.code,
          hint: error.hint,
          status,
          statusText
        },
        { status: status || 500 }
      );
    }

    console.log(`Successfully fetched ${elections?.length || 0} elections`);
    return NextResponse.json({ 
      success: true,
      count: elections?.length || 0,
      elections: elections || []
    });
    
  } catch (error: any) {
    console.error('Unexpected error:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      cause: error.cause
    });
    
    return NextResponse.json(
      { 
        error: 'An unexpected error occurred',
        message: error.message,
        name: error.name,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
