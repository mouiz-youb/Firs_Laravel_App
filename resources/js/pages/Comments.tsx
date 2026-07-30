import CommentList from '@/components/CommentList'
import React from 'react'

function Comments() {
  return (
    <div className='w-full  flex justify-center  items-center flex-col  gap-5 '>
      Comments Components 
      <div>
        <CommentList/>
      </div>
    </div>
  )
}

export default Comments
